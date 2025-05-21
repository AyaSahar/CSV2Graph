import warnings
from neo4j import GraphDatabase
import os
import networkx as nx
from hashlib import md5
from pyvis.network import Network
from py2neo import Graph
import logging
import json
from typing import Optional, Dict, List, Tuple, Set
from bs4 import BeautifulSoup


class GraphHandler:
    def __init__(self, uri: str, user: str, password: str):
        self.uri = uri
        self.user = user
        self.password = password
        self.graph: Optional[Graph] = None
        self.db_name: Optional[str] = None
        self.current_db: Optional[str] = None
        self.verified_dbs: Set[str] = set()
        self.driver = GraphDatabase.driver(uri, auth=(user, password))
        logging.basicConfig(level=logging.INFO)

    def set_db(self, db_name: str) -> None:
        self.db_name = db_name
        self.current_db = db_name
        self.graph = Graph(self.uri, auth=(self.user, self.password), name=db_name)

    def _resolve_db_name(self, db_name: Optional[str]) -> str:
        resolved = db_name or self.current_db
        if not resolved:
            if not hasattr(self, 'warned_about_db'):
                warnings.warn("Database name not set. Please use set_db() or pass db_name explicitly.")
                self.warned_about_db = True
            raise ValueError("No database name provided or set in handler.")
        return resolved

    def get_or_create_db(self, db_name: Optional[str] = None) -> None:
        db_name = self._resolve_db_name(db_name)
        allowed_dbs = {"csvkg", "owlkg"}

        if db_name in self.verified_dbs:
            return

        with self.driver.session(database="system") as session:
            result = session.run("SHOW DATABASES")
            existing_dbs = [record["name"] for record in result]

            if db_name not in existing_dbs:
                if db_name in allowed_dbs:
                    session.run(f"CREATE DATABASE {db_name}")
                    logging.info(f"Database '{db_name}' created.")
                else:
                    raise ValueError(f"Database '{db_name}' is not allowed. Allowed: {allowed_dbs}")
            else:
                logging.info(f"Connected to existing database '{db_name}'.")

        self.verified_dbs.add(db_name)

    def close(self) -> None:
        self.driver.close()

    def clear_graph(self, db_name: Optional[str] = None, batch_size: int = 10000) -> None:
        db_name = self._resolve_db_name(db_name)
        self.get_or_create_db(db_name)
        with self.driver.session(database=db_name) as session:
            while True:
                result = session.run(
                    "MATCH (n) "
                    f"WITH n LIMIT {batch_size} "
                    "DETACH DELETE n "
                    "RETURN count(n) AS deleted"
                )
                deleted = result.single()["deleted"]
                logging.info(f"Deleted {deleted} nodes...")
                if deleted == 0:
                    break

    def create_node(self, label: str, properties: Dict, db_name: Optional[str] = None) -> None:
        db_name = self._resolve_db_name(db_name)
        self.get_or_create_db(db_name)
        query = f"CREATE (n:{label} $props)"
        with self.driver.session(database=db_name) as session:
            session.run(query, props=properties)

    def create_relationship(self, from_label: str, from_id: str, to_label: str,
                            to_id: str, rel_type: str, db_name: Optional[str] = None) -> None:
        db_name = self._resolve_db_name(db_name)
        self.get_or_create_db(db_name)
        with self.driver.session(database=db_name) as session:
            try:
                session.run(f"""
                    MATCH (a:{from_label} {{id: $from_id}})
                    MATCH (b:{to_label} {{id: $to_id}})
                    CREATE (a)-[r:{rel_type} {{created_at: $created_at}}]->(b)
                """, from_id=from_id, to_id=to_id, created_at="2025")
                logging.info(f"Relationship created: {from_label} ({from_id}) -> {to_label} ({to_id}) as {rel_type}")
            except Exception as e:
                logging.error(f"Error creating relationship: {e}")

    def process_relationships(self, relationships: List[Dict], from_id: str,
                              to_id_map: Dict[str, str], db_name: Optional[str] = None) -> None:
        db_name = self._resolve_db_name(db_name)
        self.get_or_create_db(db_name)
        for rel in relationships:
            try:
                self.create_relationship(
                    from_label=rel["from"],
                    from_id=from_id,
                    to_label=rel["to"],
                    to_id=to_id_map[rel["to"]],
                    rel_type=rel["type"],
                    db_name=db_name
                )
            except Exception as e:
                logging.error(f"Error while processing relationship: {e}")

    def fetch_graph_data(self, db_name: Optional[str] = None) -> Tuple[List[Dict], List[Dict]]:
        db_name = self._resolve_db_name(db_name)
        self.get_or_create_db(db_name)
        with self.driver.session(database=db_name) as session:
            nodes = session.run("MATCH (n) RETURN n")
            relationships = session.run("MATCH (n)-[r]->(m) RETURN n, r, m")

            node_list = []
            edge_list = []

            for record in nodes:
                node = record["n"]
                node_list.append({
                    "id": node.get("id", node.id),
                    "label": list(node.labels)[0],
                    **{k: v for k, v in node.items()}
                })

            for record in relationships:
                edge = record["r"]
                edge_list.append({
                    "source": record["n"].get("id", record["n"].id),
                    "target": record["m"].get("id", record["m"].id),
                    "type": edge.type,
                    "properties": dict(edge)
                })

        return node_list, edge_list

    def convert_to_networkx(self, node_list: List[Dict], edge_list: List[Dict]) -> nx.DiGraph:
        G = nx.DiGraph()
        valid_node_ids = {node["id"] for node in node_list}

        for node in node_list:
            node_copy = dict(node)
            label = node_copy.pop("label", str(node["id"]))
            G.add_node(node["id"], label=label, **node_copy)

        for edge in edge_list:
            source = edge["source"]
            target = edge["target"]
            if source in valid_node_ids and target in valid_node_ids:
                G.add_edge(source, target, type=edge["type"], **edge["properties"])
            else:
                logging.warning(f"Skipping edge {source} -> {target}: missing node(s)")

        return G

    def visualize_with_pyvis(self, G, output_file="graph.html", db_name=None):
        """Visualizes the graph using PyVis."""
        db_name = self._resolve_db_name(db_name)
        self.get_or_create_db(db_name)

        net = Network(
            notebook=False,
            directed=True,
            height="800px",
            width="100%",
            bgcolor="#222222",
            font_color="white"
        )

        def generate_color(label, color_palette):
            hashed_value = int(md5(label.encode("utf-8")).hexdigest(), 16)
            return color_palette[hashed_value % len(color_palette)]

        color_palette = ["#e6194b", "#3cb44b", "#ffe119", "#4363d8", "#f58231", "#911eb4",
                         "#46f0f0", "#f032e6", "#bcf60c", "#fabebe", "#008080", "#e6beff",
                         "#9a6324", "#fffac8", "#800000", "#aaffc3", "#808000", "#ffd8b1", "#000075", "#808080"]

        color_map = {label: generate_color(label, color_palette)
                     for label in set(data.get("label", "") for _, data in G.nodes(data=True))}

        print("\n--- Adding Nodes ---")
        for node_id, node_data in G.nodes(data=True):
            label = str(node_data.get("label", node_id))
            title = "<br>".join([f"{k}: {v}" for k, v in node_data.items() if k != "label"])
            color = color_map.get(label, "#ffffff")
            net.add_node(str(node_id), label=f"{label}: {node_data.get('value', '')}", title=title, color=color, group=label)

        print("\n--- Adding Edges ---")
        for source, target, edge_data in G.edges(data=True):
            rel_type = edge_data.get("type", "")
            net.add_edge(str(source), str(target), title=rel_type)

        net.save_graph(output_file)

        with open(output_file, "r", encoding="utf-8") as f:
            html_content = f.read()

        injected_html = f"""
        <div style='padding: 10px; background: #111;'>
            <input type='text' id='searchBox' placeholder='🔍 Search nodes...' style='padding: 5px; font-size: 14px;' />
            <select id='filterDropdown' style='padding: 5px; font-size: 14px;'>
                <option value=''>🔃 Show All</option>
                {''.join([f"<option value='{label}'>{label}</option>" for label in color_map.keys()])}
            </select>
            <span style='margin-left: 20px; color: white;'>Legend:</span>
            {''.join([f"<span style='color:{color}; margin: 0 10px;'>⬤ {label}</span>" for label, color in color_map.items()])}
        </div>
        """

        script = """
        <script>
            const searchInput = document.getElementById('searchBox');
            const dropdown = document.getElementById('filterDropdown');

            searchInput.addEventListener('input', function() {
                const term = this.value.toLowerCase();
                network.body.data.nodes.update(
                    network.body.data.nodes.get().map(n => {
                        const match = n.label.toLowerCase().includes(term);
                        return {...n, hidden: term ? !match : false};
                    })
                );
            });

            dropdown.addEventListener('change', function() {
                const value = this.value;
                network.body.data.nodes.update(
                    network.body.data.nodes.get().map(n => {
                        return {...n, hidden: value ? n.group !== value : false};
                    })
                );
            });
        </script>
        """

        html_content = html_content.replace("<body>", f"<body>\n{injected_html}")
        html_content = html_content.replace("</body>", f"{script}\n</body>")

        with open(output_file, "w", encoding="utf-8") as f:
            f.write(html_content)

        print(f"\n✅ Graph saved: {output_file}")
        return html_content

    def export_as_cypher(self) -> str:
        """
        Exporte le graphe Neo4j en mémoire (stream) en utilisant APOC.
        Compatible avec les environnements cloud/sandbox sans accès disque.
        """
        try:
            if not self.graph:
                raise Exception("La connexion au graphe n'est pas initialisée")

            apoc_check = """
            CALL dbms.procedures() 
            YIELD name 
            WHERE name = 'apoc.export.cypher.all'
            RETURN count(*) > 0 AS apoc_available
            """
            if not self.graph.run(apoc_check).evaluate():
                raise Exception("Extension APOC non disponible ou incomplète")

            config = {
                'format': 'cypher-shell',
                'useOptimizations': {'type': 'UNWIND_BATCH', 'optimize': True},
                'saveIndexNames': True,
                'saveConstraintNames': True,
                'batchSize': 10000,
                'stream': True
            }

            export_query = """
            CALL apoc.export.cypher.all(
                null,
                $config
            )
            YIELD cypherStatements
            RETURN cypherStatements
            """

            result = self.graph.run(export_query, {'config': config}).data()
            if not result:
                raise Exception("Échec de l'export APOC en mémoire")

            content = result[0]["cypherStatements"]
            content = content.replace('CREATE INDEX', '\n\nCREATE INDEX')
            content = content.replace('CREATE CONSTRAINT', '\n\nCREATE CONSTRAINT')

            return content

        except Exception as e:
            error_msg = f"""
            Erreur d'export Cypher :
            - Type : {type(e).__name__}
            - Message : {str(e)}
            - Conseils : Vérifiez que :
                * APOC est correctement installé
                * L'utilisateur a les droits 'apoc.export.*'
                * La version d'APOC est compatible (>= 4.0)
            """
            logging.error(error_msg)
            raise RuntimeError(error_msg) from e
