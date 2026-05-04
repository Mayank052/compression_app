from .tree import Node

def decode_data(encoded_data: str, root: Node) -> bytes:
    """Decodes the binary string back to original bytes using the Huffman tree."""
    if not encoded_data or root is None:
        return b""
        
    decoded_bytes = bytearray()
    
    # Handle single character edge case
    if root.left is not None and root.right is None and root.left.char is not None:
        for bit in encoded_data:
            decoded_bytes.append(root.left.char)
        return bytes(decoded_bytes)
        
    current_node = root
    for bit in encoded_data:
        if bit == '0':
            current_node = current_node.left
        else:
            current_node = current_node.right
            
        # If we reached a leaf node
        if current_node.char is not None:
            decoded_bytes.append(current_node.char)
            current_node = root # Reset to root for next character
            
    return bytes(decoded_bytes)
