from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Dict, Any
import time
import base64
import numpy as np
import io
from scipy.io import wavfile
from huffman.tree import build_frequency_dict, build_huffman_tree
from huffman.encoder import generate_huffman_codes, encode_data
from huffman.decoder import decode_data
from huffman.utils import pad_encoded_data, remove_padding, serialize_tree, deserialize_tree

router = APIRouter(prefix="/audio", tags=["Audio"])

class DecompressAudioRequest(BaseModel):
    compressed_data: str
    tree: Dict[str, Any]
    extra_padding: int
    dtype: str
    sample_rate: int

@router.post("/compress")
async def compress_audio(file: UploadFile = File(...)):
    start_time = time.time()
    
    if not file.filename.endswith('.wav'):
        raise HTTPException(status_code=400, detail="Only .wav files are supported")
        
    try:
        # Read WAV file
        sample_rate, data = wavfile.read(file.file)
        # Convert audio data to bytes
        content = data.tobytes()
        dtype_str = str(data.dtype)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid WAV file: {str(e)}")
        
    if not content:
        raise HTTPException(status_code=400, detail="Audio is empty")
        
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
        "dtype": dtype_str,
        "sample_rate": sample_rate,
        "original_size": len(content),
        "compressed_size": len(padded_bytes),
        "compression_ratio": round(compression_ratio, 4),
        "execution_time": round(execution_time, 4)
    }

@router.post("/decompress")
async def decompress_audio(request: DecompressAudioRequest):
    start_time = time.time()
    
    try:
        data_bytes = base64.b64decode(request.compressed_data)
        tree_dict = request.tree
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid input data: {str(e)}")
        
    encoded_str = remove_padding(data_bytes, request.extra_padding)
    root = deserialize_tree(tree_dict)
    decoded_bytes = decode_data(encoded_str, root)
    
    # Reconstruct audio
    try:
        # Reconstruct numpy array
        audio_arr = np.frombuffer(decoded_bytes, dtype=np.dtype(request.dtype))
        
        # Write to WAV byte buffer
        buffered = io.BytesIO()
        wavfile.write(buffered, request.sample_rate, audio_arr)
        audio_base64 = base64.b64encode(buffered.getvalue()).decode('utf-8')
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to reconstruct audio: {str(e)}")
    
    execution_time = time.time() - start_time
    
    return {
        "decompressed_audio": audio_base64,
        "execution_time": round(execution_time, 4)
    }
