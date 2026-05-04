from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Dict, Any
import time
import base64
from huffman.tree import build_frequency_dict, build_huffman_tree
from huffman.encoder import generate_huffman_codes, encode_data
from huffman.decoder import decode_data
from huffman.utils import pad_encoded_data, remove_padding, serialize_tree, deserialize_tree

router = APIRouter(prefix="/text", tags=["Text"])

class DecompressRequest(BaseModel):
    compressed_data: str
    tree: Dict[str, Any]
    extra_padding: int

@router.post("/compress")
async def compress_text(file: UploadFile = File(...)):
    start_time = time.time()
    
    if not file.filename.endswith('.txt'):
        raise HTTPException(status_code=400, detail="Only .txt files are supported")
        
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="File is empty")
        
    # Build Huffman Tree
    freq_dict = build_frequency_dict(content)
    tree = build_huffman_tree(freq_dict)
    
    # Generate Codes
    codes = generate_huffman_codes(tree)
    
    # Encode Data
    encoded_str = encode_data(content, codes)
    
    # Pad and convert to bytes
    padded_bytes, extra_padding = pad_encoded_data(encoded_str)
    
    execution_time = time.time() - start_time
    compression_ratio = len(padded_bytes) / len(content) if len(content) > 0 else 0
    
    return {
        "compressed_data": base64.b64encode(padded_bytes).decode('utf-8'),
        "tree": serialize_tree(tree),
        "extra_padding": extra_padding,
        "original_size": len(content),
        "compressed_size": len(padded_bytes),
        "compression_ratio": round(compression_ratio, 4),
        "execution_time": round(execution_time, 4)
    }

@router.post("/decompress")
async def decompress_text(request: DecompressRequest):
    start_time = time.time()
    
    try:
        data_bytes = base64.b64decode(request.compressed_data)
        tree_dict = request.tree
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid input data: {str(e)}")
        
    # Remove padding
    encoded_str = remove_padding(data_bytes, request.extra_padding)
    
    # Deserialize tree
    root = deserialize_tree(tree_dict)
    
    # Decode Data
    decoded_bytes = decode_data(encoded_str, root)
    
    execution_time = time.time() - start_time
    
    return {
        "decompressed_text": decoded_bytes.decode('utf-8', errors='replace'),
        "execution_time": round(execution_time, 4)
    }
