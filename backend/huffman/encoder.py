from typing import Dict
from .tree import Node

def build_codes(node: Node, current_code: str, codes: Dict[int, str]):
    """Recursively builds the dictionary of Huffman codes."""
    if node is None:
        return
        
    # If it's a leaf node, assign the current code
    if node.char is not None:
        codes[node.char] = current_code
        return
        
    build_codes(node.left, current_code + "0", codes)
    build_codes(node.right, current_code + "1", codes)

def generate_huffman_codes(root: Node) -> Dict[int, str]:
    """Generates the Huffman code dictionary from the tree root."""
    codes = {}
    if root is not None:
        build_codes(root, "", codes)
    return codes

def encode_data(data: bytes, codes: Dict[int, str]) -> str:
    """Encodes the given bytes data into a binary string using the codes."""
    return "".join(codes[byte] for byte in data)
