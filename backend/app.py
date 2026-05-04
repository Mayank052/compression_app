from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import text, image, audio, visualize

app = FastAPI(
    title="Huffman Compression API", 
    description="API for compressing and decompressing text, images, and audio using Huffman Coding."
)

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production to specific frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(text.router)
app.include_router(image.router)
app.include_router(audio.router)
app.include_router(visualize.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Huffman Compression API"}
