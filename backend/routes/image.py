from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, List
import time
import base64
import numpy as np
from PIL import Image
import io
from huffman.tree import build_frequency_dict, build_huffman_tree
from huffman.encoder import generate_huffman_codes, encode_data
from huffman.decoder import decode_data
from huffman.utils import pad_encoded_data, remove_padding, serialize_tree, deserialize_tree

router = APIRouter(prefix="/image", tags=["Image"])

class DecompressImageRequest(BaseModel):
    compressed_data: str
    tree: Dict[str, Any]
    extra_padding: int
    shape: List[int]

@router.post("/compress")
async def compress_image(file: UploadFile = File(...)):
    start_time = time.time()
    
    try:
        # Read image
        img = Image.open(file.file).convert('L') # Convert to grayscale
        img_arr = np.array(img, dtype=np.uint8)
        shape = img_arr.shape
        content = img_arr.tobytes()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")
        
    if not content:
        raise HTTPException(status_code=400, detail="Image is empty")
        
    freq_dict = build_frequency_dict(content)
    tree = build_huffman_tree(freq_dict)
    codes = generate_huffman_codes(tree)
    encoded_str = encode_data(content, codes)
    padded_bytes, extra_padding = pad_encoded_data(encoded_str)
    
    execution_time = time.time() - start_time
    compression_ratio = len(padded_bytes) / len(content) if len(content) > 0 else 0
    
    return {
        "compressed_data": base64.b64encode(padded_bytes).decode('utf-8'),
        "tree": serialize_tree(tree),
        "extra_padding": extra_padding,
        "shape": list(shape),
        "original_size": len(content),
        "compressed_size": len(padded_bytes),
        "compression_ratio": round(compression_ratio, 4),
        "execution_time": round(execution_time, 4)
    }

@router.post("/decompress")
async def decompress_image(request: DecompressImageRequest):
    start_time = time.time()
    
    try:
        data_bytes = base64.b64decode(request.compressed_data)
        tree_dict = request.tree
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid input data: {str(e)}")
        
    encoded_str = remove_padding(data_bytes, request.extra_padding)
    root = deserialize_tree(tree_dict)
    decoded_bytes = decode_data(encoded_str, root)
    
    # Reconstruct image
    try:
        img_arr = np.frombuffer(decoded_bytes, dtype=np.uint8).reshape(request.shape)
        img = Image.fromarray(img_arr, mode='L')
        
        # Convert image to base64 for returning
        buffered = io.BytesIO()
        img.save(buffered, format="PNG")
        img_base64 = base64.b64encode(buffered.getvalue()).decode('utf-8')
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to reconstruct image: {str(e)}")
    
    execution_time = time.time() - start_time
    
    return {
        "decompressed_image": img_base64, # Returns as a base64 string
        "execution_time": round(execution_time, 4)
    }
