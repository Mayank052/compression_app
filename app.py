from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import text, image, audio, visualize

app = FastAPI(
    title="Huffman Compression API"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(text.router)
app.include_router(image.router)
app.include_router(audio.router)
app.include_router(visualize.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to Huffman API"}
from mangum import Mangum

handler = Mangum(app)