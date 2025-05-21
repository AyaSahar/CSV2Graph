import pandas as pd
import json
from app.graph import GraphHandler  # GraphHandler must now handle DB selection robustly
import rdflib
from rdflib.namespace import RDF, RDFS, OWL
from io import StringIO

# === CSV Parsing ===
def parse_csv(file):
    """Parse a CSV file into a Pandas DataFrame."""
    try:
        df = pd.read_csv(file.file)
        return df
    except Exception as e:
        raise ValueError(f"Failed to parse CSV: {str(e)}")

# === GraphHandler Initialization ===
def get_graph_handler(uri, user, password, db_name):
    return GraphHandler(uri=uri, user=user, password=password, db_name=db_name)

# === OWL Processing ===
def process_owl_file(owl_file_path: str, graph: GraphHandler):
    # Clear the graph BEFORE inserting new data
    graph.clear_graph()

    g = rdflib.Graph()
    g.parse(owl_file_path, format="xml")

    node_id_counter = 0
    node_id_map = {}

    for s, p, o in g:
        # Use labels from URI if possible, else fallback to full URI
        subject_label = str(s).split('#')[-1] if '#' in str(s) else str(s).split('/')[-1]
        object_label = str(o).split('#')[-1] if '#' in str(o) else str(o).split('/')[-1]
        rel_type = str(p).split('#')[-1] if '#' in str(p) else str(p).split('/')[-1]

        # Skip blank nodes
        if isinstance(s, rdflib.BNode) or isinstance(o, rdflib.BNode):
            continue

        # Always create subject node
        if s not in node_id_map:
            node_id_map[s] = node_id_counter
            graph.create_node(subject_label, {"id": node_id_counter, "value": str(s)})
            node_id_counter += 1

        # If object is a URI, create node and relationship
        if isinstance(o, rdflib.URIRef):
            if o not in node_id_map:
                node_id_map[o] = node_id_counter
                graph.create_node(object_label, {"id": node_id_counter, "value": str(o)})
                node_id_counter += 1

            from_id = node_id_map.get(s)
            to_id = node_id_map.get(o)
            if from_id is not None and to_id is not None:
                graph.create_relationship(
                    from_label=subject_label,
                    from_id=from_id,
                    to_label=object_label,
                    to_id=to_id,
                    rel_type=rel_type
                )

        # If object is a literal, attach as property to subject node (optional)
        elif isinstance(o, rdflib.Literal):
            # Optional: attach literal as property to the subject node
            pass  # Implement this if needed

    print("✅ OWL processing complete.")

# === CSV to Graph Processing ===
def generate_graph_from_df(df: pd.DataFrame, graph: GraphHandler, relations):
    graph.clear_graph()
    node_id_counter = 0
    node_id_map = {}

    for _, row in df.iterrows():
        for col_name in df.columns:
            node_value = row.get(col_name)
            if pd.notna(node_value):
                node_label = col_name.replace(" ", "_")
                if node_value not in node_id_map:
                    node_id_map[node_value] = node_id_counter
                    graph.create_node(node_label, {"id": node_id_counter, "value": node_value})
                    node_id_counter += 1

    for relation in relations:
        from_label = relation["from"]
        to_label = relation["to"]
        rel_type = relation["type"]

        for _, row in df.iterrows():
            from_value = row.get(from_label)
            to_value = row.get(to_label)

            if pd.notna(from_value) and pd.notna(to_value):
                from_id = node_id_map.get(from_value)
                to_id = node_id_map.get(to_value)
                if from_id is not None and to_id is not None:
                    graph.create_relationship(
                        from_label=from_label.replace(" ", "_"),
                        from_id=from_id,
                        to_label=to_label.replace(" ", "_"),
                        to_id=to_id,
                        rel_type=rel_type
                    )

def generate_graph_from_df_predict(df, graph, relation_map):
    """Generate a graph from a DataFrame using predicted relations."""
    try:
        # Clear existing graph
        graph.clear_graph()
        
        # Create nodes for each unique value in each column
        for column in df.columns:
            unique_values = df[column].unique()
            for value in unique_values:
                if pd.notna(value):  # Skip NaN values
                    # Create a node with the column name as label and value as property
                    node = Node(column, value=str(value))
                    graph.graph.merge(node, column, "value")
        
        # Create relationships based on the relation map
        for (col1, col2), relation_type in relation_map.items():
            if relation_type == "related":
                # Get all pairs of values from these columns
                for _, row in df.iterrows():
                    if pd.notna(row[col1]) and pd.notna(row[col2]):
                        # Create nodes if they don't exist
                        node1 = Node(col1, value=str(row[col1]))
                        node2 = Node(col2, value=str(row[col2]))
                        
                        # Merge nodes
                        graph.graph.merge(node1, col1, "value")
                        graph.graph.merge(node2, col2, "value")
                        
                        # Create relationship
                        rel = Relationship(node1, relation_type, node2)
                        graph.graph.merge(rel)
        
        return True
    except Exception as e:
        print(f"Error generating graph: {str(e)}")
        return False

# === Entry Point for Testing ===
if __name__ == "__main__":
    import sys

    # Initialize GraphHandler with DB
    graph_handler = get_graph_handler("csvkg")  # You can switch to "owlkg" if needed

    # Load CSV
    csv_file = open("data.csv", "rb")
    df = parse_csv(csv_file)

    # Get relationships
    relations_input = input("Paste your JSON relationship definitions:\n")
    relations = json.loads(relations_input)

    # Generate the graph
    generate_graph_from_df(df, graph_handler, relations)

    # Visualize
    node_list, edge_list = graph_handler.fetch_graph_data()
    G = graph_handler.convert_to_networkx(node_list, edge_list)
    graph_handler.visualize_with_pyvis(G)

    print("✅ Graph visualization saved as 'graph.html'")
