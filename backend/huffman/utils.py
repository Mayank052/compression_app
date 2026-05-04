from typing import Tuple

def pad_encoded_data(encoded_text: str) -> Tuple[bytes, int]:
    """Pads the encoded text to be a multiple of 8 bits and converts to bytes."""
    extra_padding = 8 - len(encoded_text) % 8
    if extra_padding == 8:
        extra_padding = 0
        
    padded_info = encoded_text + "0" * extra_padding
    
    b = bytearray()
    for i in range(0, len(padded_info), 8):
        byte = padded_info[i:i+8]
        b.append(int(byte, 2))
        
    return bytes(b), extra_padding

def remove_padding(padded_data: bytes, extra_padding: int) -> str:
    """Removes padding from the encoded binary string."""
    binary_string = ""
    for byte in padded_data:
        bits = bin(byte)[2:].rjust(8, '0')
        binary_string += bits
        
    if extra_padding > 0:
        binary_string = binary_string[:-extra_padding]
        
    return binary_string

def serialize_tree(node) -> dict:
    """Serializes the Huffman tree into a dictionary for JSON response."""
    if node is None:
        return None
    
    if node.char is not None:
        return {"char": node.char, "freq": node.freq}
        
    return {
        "freq": node.freq,
        "left": serialize_tree(node.left),
        "right": serialize_tree(node.right)
    }

def deserialize_tree(data: dict):
    """Deserializes a dictionary back into a Huffman tree."""
    from .tree import Node
    if data is None:
        return None
        
    if "char" in data:
        return Node(data["char"], data["freq"])
        
    node = Node(None, data["freq"])
    node.left = deserialize_tree(data.get("left"))
    node.right = deserialize_tree(data.get("right"))
    return node
