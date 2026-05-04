from fastapi import APIRouter, UploadFile, File, HTTPException
import time
from huffman.tree import build_frequency_dict, build_huffman_tree
from huffman.encoder import generate_huffman_codes
from huffman.utils import serialize_tree

router = APIRouter(prefix="/visualize", tags=["Visualize"])

@router.post("/tree")
async def get_tree_visualization(file: UploadFile = File(...)):
    """Upload a file to get its Huffman tree structure for visualization."""
    start_time = time.time()
    
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="File is empty")
        
    freq_dict = build_frequency_dict(content)
    tree = build_huffman_tree(freq_dict)
    codes = generate_huffman_codes(tree)
    
    # Format character representations for better frontend display
    formatted_freq = {}
    for char, freq in freq_dict.items():
        if char == 10:
            key = "\\n"
        elif char == 13:
            key = "\\r"
        elif char == 9:
            key = "\\t"
        elif char == 32:
            key = "SPACE"
        elif 32 <= char <= 126:
            key = chr(char)
        else:
            key = f"HEX({hex(char)})"
            
        formatted_freq[key] = freq
    
    # Map codes similarly
    formatted_codes = {}
    for char, code in codes.items():
        if char == 10:
            key = "\\n"
        elif char == 13:
            key = "\\r"
        elif char == 9:
            key = "\\t"
        elif char == 32:
            key = "SPACE"
        elif 32 <= char <= 126:
            key = chr(char)
        else:
            key = f"HEX({hex(char)})"
            
        formatted_codes[key] = code
    
    execution_time = time.time() - start_time
    
    return {
        "frequencies": formatted_freq,
        "codes": formatted_codes,
        "tree": serialize_tree(tree),
        "execution_time": round(execution_time, 4)
    }
