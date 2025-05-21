from fastapi import FastAPI, Depends, HTTPException, Query, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, FileResponse, JSONResponse
from pydantic import BaseModel
import json
import os
import pandas as pd
import networkx as nx
from app.graph import GraphHandler
from app.utils import parse_csv, generate_graph_from_df, generate_graph_from_df_predict, get_graph_handler, process_owl_file
from app.feature_extractor import pair_to_features
from py2neo import Graph, Node, Relationship
import rdflib
import logging
from io import StringIO
import tempfile
from rdflib.util import guess_format
from py2neo.client import ConnectionProfile
import subprocess
import shutil
import joblib
import numpy as np
from app.model import load_model  # Import the load_model function

# Initialize logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Load the trained model
model = load_model()

def predict_relations(features):
    """Predict relationships using the trained model."""
    # Convert features to numpy array and reshape for prediction
    features_array = np.array(features).reshape(-1, 1)
    
    # Make predictions using the trained model
    predictions = model.predict(features_array)
    
    return predictions

class LabelEncoder:
    def inverse_transform(self, predictions):
        """Convert predictions to labels"""
        return predictions  # Return the predictions directly

# Initialize FastAPI app
app = FastAPI()

# Middleware for handling CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup and shutdown handlers
@app.on_event("startup")
async def startup_event():
    logger.info("Application startup")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Application shutdown")

# Define the input model
class InputData(BaseModel):
    file: UploadFile = File(...)

# Prediction endpoint
@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        logger.debug("Starting prediction process")
        
        # Read the CSV file
        content = await file.read()
        df = pd.read_csv(StringIO(content.decode("utf-8")))
        logger.debug(f"Read CSV with columns: {df.columns.tolist()}")

        # Get column names
        columns = df.columns.tolist()
        logger.debug(f"Found columns: {columns}")
        
        # Generate all possible column pairs
        column_pairs = []
        for i in range(len(columns)):
            for j in range(i + 1, len(columns)):
                column_pairs.append((columns[i], columns[j]))
        logger.debug(f"Generated {len(column_pairs)} column pairs")

        # Prepare features for each column pair
        features_list = []
        for col1, col2 in column_pairs:
            logger.debug(f"Processing columns: {col1} and {col2}")
            # Get sample text from each column
            sample1 = ' '.join(df[col1].astype(str).head(5).tolist())
            sample2 = ' '.join(df[col2].astype(str).head(5).tolist())
            logger.debug(f"Text samples: {sample1[:50]}... and {sample2[:50]}...")
            
            # Extract features using the DataFrame and column names
            features = pair_to_features(df, col1, col2)
            features_list.append(features)

        # Convert features to numpy array
        features_array = np.array(features_list)
        logger.debug(f"Generated features array with shape: {features_array.shape}")
        
        # Make predictions
        predictions = predict_relations(features_array)
        logger.debug(f"Made {len(predictions)} predictions")
        
        # Decode predictions
        label_encoder = LabelEncoder()
        decoded_predictions = label_encoder.inverse_transform(predictions)
        logger.debug(f"Decoded predictions: {decoded_predictions}")
        
        # Prepare the response
        results = []
        relation_map = {}
        
        for (col1, col2), pred in zip(column_pairs, decoded_predictions):
            results.append({
                "column1": col1,
                "column2": col2,
                "predicted_relation": pred
            })
            # Add to relation map for graph generation
            relation_map[f"{col1}_{col2}"] = pred

        # Create a new GraphHandler instance
        graph = GraphHandler(uri="bolt://localhost:7687", user="neo4j", password="Password")
        graph.set_db("csvkg")

        # Ensure the database exists
        graph.get_or_create_db("csvkg")
        graph.set_db("csvkg")

        # Generate and populate the graph in Neo4j from DataFrame and relation map
        generate_graph_from_df_predict(df, graph, relation_map)

        return {
            "status": "success",
            "predictions": results,
            "message": "Knowledge graph created successfully!"
        }

    except Exception as e:
        logger.error(f"Error in predict endpoint: {str(e)}")
        return {
            "status": "error",
            "message": str(e)
        }

# Route to upload a CSV file and create a graph in Neo4j
@app.post("/upload_csv/")
async def upload_file(
    file: UploadFile = File(...),
    relations: str = Form(None)  # optional for OWL files
):
    try:
        file_name = file.filename

        # Determine the database name based on file type (CSV or OWL)
        if file_name.endswith(".csv"):
            db_name = "csvkg"
        elif file_name.endswith(".owl"):
            db_name = "owlkg"
        else:
            return {"error": "Unsupported file type. Only CSV and OWL are supported."}

        # Create new GraphHandler instance
        # Initialize the graph handler and connect to the right database
        graph = GraphHandler(uri="bolt://localhost:7687", user="neo4j", password="Password")
        graph.set_db(db_name)



        # Ensure the database exists or is created before processing
        graph.get_or_create_db(db_name)
        graph.set_db(db_name)
        print(f"Using database: {db_name}")

        # Read file content
        content = await file.read()

        if file_name.endswith(".csv"):
            # Parse the CSV file into a DataFrame
            df = pd.read_csv(StringIO(content.decode("utf-8"))) # type: ignore
            print("CSV file parsed successfully")

            if relations is None:
                return {"error": "Relations JSON is required for CSV upload."}

            try:
                relation_map = json.loads(relations)
            except json.JSONDecodeError as e:
                return {"error": f"Invalid JSON in relations: {str(e)}"}

            # Generate and populate the graph in Neo4j from DataFrame
            generate_graph_from_df(df, graph, relation_map)

        elif file_name.endswith(".owl"):
          # Save the OWL file to a temporary path
          owl_file_path = "/tmp/uploaded_owl.owl"  # Temporary path to store the file
          with open(owl_file_path, "wb") as f:
           f.write(content)

          print(f"OWL file saved at {owl_file_path}")

          # Now call the method to process the OWL file
          process_owl_file(owl_file_path, graph)


    except Exception as e:
     return {"error": f"An error occurred: {str(e)}"}

    return {"message": "Graph created successfully!"}

# Route to visualize the graph stored in Neo4j
@app.get("/csvkg/visualize", response_class=HTMLResponse)
def visualize_csv_graph():
    graph = GraphHandler(uri="bolt://localhost:7687", user="neo4j", password="Password")
    graph.set_db("csvkg")  # Assuming you're using a specific DB for CSV

    try:
        # Fetch the graph data (nodes and edges) from Neo4j
        node_list, edge_list = graph.fetch_graph_data()

        # Convert Neo4j data into a NetworkX graph
        G = graph.convert_to_networkx(node_list, edge_list)

        # Save the graph visualization to an HTML file
        output_file = "csv_graph.html"
        graph.visualize_with_pyvis(G, output_file)

        # Open the HTML file and return its content
        with open(output_file, "r", encoding="utf-8") as f:
            html_content = f.read()

        return HTMLResponse(content=html_content, status_code=200)
    except Exception as e:
        return HTMLResponse(content=f"<h2>Error generating CSV visualization: {str(e)}</h2>", status_code=500)




@app.post("/upload_ontology/")
async def upload_ontology(file: UploadFile = File(...)):
    try:
        file_name = file.filename

        # Validate file extension
        if not file_name.endswith(".owl"):
            raise HTTPException(status_code=400, detail="Only OWL files are supported.")

        # Set the target Neo4j database
        db_name = "owlkg"
        graph = GraphHandler(uri="bolt://localhost:7687", user="neo4j", password="Password")

        # Ensure the database exists or is created
        graph.get_or_create_db(db_name)
        graph.set_db(db_name)
        print(f"Using database: {db_name}")

        # Read the OWL file content
        content = await file.read()

        # Save the OWL content to a temp file
        with tempfile.NamedTemporaryFile(delete=False, suffix=".owl") as tmp_file:
            tmp_file.write(content)
            tmp_path = tmp_file.name

        print(f"OWL file temporarily saved at {tmp_path}")

        # Parse RDF/OWL content
        g = rdflib.Graph()
        file_format = guess_format(tmp_path)
        if not file_format:
            raise HTTPException(
                status_code=400,
                detail="Unsupported or unrecognized file format. Please provide OWL in RDF/XML or Turtle format."
            )

        g.parse(tmp_path, format=file_format)
        print(f"Parsed OWL file with format: {file_format}")

        # Insert RDF triples into Neo4j
        count = 0
        for subj, pred, obj in g:
            subj_node = Node("Entity", name=str(subj))
            obj_node = Node("Entity", name=str(obj))
            rel_type = str(pred).split("#")[-1] if "#" in str(pred) else str(pred).split("/")[-1]
            rel = Relationship(subj_node, rel_type, obj_node)

            graph.graph.merge(subj_node, "Entity", "name")
            graph.graph.merge(obj_node, "Entity", "name")
            graph.graph.merge(rel)
            count += 1

        return {"message": f"OWL knowledge graph created successfully in '{db_name}' with {count} triples."}

    except Exception as e:
        logging.error(f"Error uploading OWL file: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process OWL file: {str(e)}")


@app.get("/owlkg/visualize", response_class=HTMLResponse)
def visualize_owl_graph():
    graph = GraphHandler(uri="bolt://localhost:7687", user="neo4j", password="Password")
    graph.set_db("owlkg")  # Assuming you're using a specific DB for OWL

    try:
        # Fetch the graph data (nodes and edges) from Neo4j
        node_list, edge_list = graph.fetch_graph_data()

        # Convert Neo4j data into a NetworkX graph
        G = graph.convert_to_networkx(node_list, edge_list)

        # Save the graph visualization to an HTML file
        output_file = "owl_graph.html"
        graph.visualize_with_pyvis(G, output_file)

        # Open the HTML file and return its content
        with open(output_file, "r", encoding="utf-8") as f:
            html_content = f.read()

        return HTMLResponse(content=html_content, status_code=200)
    except Exception as e:
        return HTMLResponse(content=f"<h2>Error generating OWL visualization: {str(e)}</h2>", status_code=500)


@app.post("/reset_graph")
def reset_graph(
    db_name: str = Query("csvkg", enum=["csvkg", "owlkg"])
):
    try:
        # Initialize GraphHandler without the db_name parameter in the constructor
        graph = GraphHandler(uri="bolt://localhost:7687", user="neo4j", password="Password")
        
        # Set the database name after initializing the object
        graph.set_db(db_name)
        
        # Clear the graph in the specified database
        graph.clear_graph()
        
        # Return success message
        return {"message": f"Graph in '{db_name}' reset successfully!"}
    except Exception as e:
        # Handle and return the error message if something goes wrong
        return {"error": f"Failed to reset graph: {str(e)}"}
    
@app.get("/download/")
async def download_graph(
    db_name: str = Query("csvkg", enum=["csvkg", "owlkg"]),
    format: str = Query("dump", enum=["dump", "cypher", "json", "html"])
):
    try:
        filepath = ""
        filename = f"{db_name}_graph"

        if format == "dump":
            dumps_folder = os.path.abspath("./dumps")
            os.makedirs(dumps_folder, exist_ok=True)

            neo4j_admin_cmd = r"C:\Users\user\neo4j-community-5.26.5-windows\neo4j-community-5.26.5\bin\neo4j-admin.bat"

            # Assumes the database has been manually stopped via Neo4j Desktop
            subprocess.run([
                neo4j_admin_cmd,
                "database", "dump",
                db_name,
                f"--to-path={dumps_folder}"
            ], check=True, capture_output=True, text=True)

            filepath = os.path.join(dumps_folder, f"{db_name}.dump")

        else:
            graph = GraphHandler(uri="bolt://localhost:7687", user="neo4j", password="Password")
            graph.set_db(db_name)

            if format == "cypher":
                filepath = f"{filename}.cypher"
                cypher_data = graph.export_as_cypher()
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(cypher_data)

            elif format == "json":
                filepath = f"{filename}.json"
                nodes, edges = graph.fetch_graph_data()
                with open(filepath, "w", encoding="utf-8") as f:
                    json.dump({"nodes": nodes, "edges": edges}, f, indent=2)

            elif format == "html":
                filepath = f"{filename}.html"
                G = graph.convert_to_networkx(*graph.fetch_graph_data())
                graph.visualize_with_pyvis(G, filepath)

        return FileResponse(
            path=filepath,
            filename=os.path.basename(filepath),
            media_type="application/octet-stream",
            headers={
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type"
            }
        )

    except FileNotFoundError as e:
        return JSONResponse(
            status_code=500, 
            content={"error": f"Command not found: {str(e)}"},
            headers={
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type"
            }
        )

    except subprocess.CalledProcessError as e:
        return JSONResponse(
            status_code=500, 
            content={"error": f"Neo4j command failed:\n{e.stderr}"},
            headers={
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type"
            }
        )

    except Exception as e:
        return JSONResponse(
            status_code=500, 
            content={"error": f"An error occurred: {str(e)}"},
            headers={
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type"
            }
        )
