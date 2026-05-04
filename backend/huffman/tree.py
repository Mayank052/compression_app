import heapq
from collections import Counter
from typing import Optional, Dict

class Node:
    """Huffman Tree Node"""
    def __init__(self, char: Optional[int], freq: int):
        self.char = char
        self.freq = freq
        self.left: Optional['Node'] = None
        self.right: Optional['Node'] = None

    def __lt__(self, other):
        # Used for min-heap
        return self.freq < other.freq

def build_frequency_dict(data: bytes) -> Dict[int, int]:
    """Builds a frequency dictionary from the given bytes data."""
    return dict(Counter(data))

def build_huffman_tree(frequency_dict: Dict[int, int]) -> Optional[Node]:
    """Builds the Huffman tree from a frequency dictionary using a min-heap."""
    if not frequency_dict:
        return None
        
    heap = []
    for char, freq in frequency_dict.items():
        heapq.heappush(heap, Node(char, freq))
        
    if len(heap) == 1:
        # Edge case: only one unique character
        node = heapq.heappop(heap)
        root = Node(None, node.freq)
        root.left = node
        return root

    # Build the tree
    while len(heap) > 1:
        node1 = heapq.heappop(heap)
        node2 = heapq.heappop(heap)
        
        # Merge the two lowest frequency nodes
        merged = Node(None, node1.freq + node2.freq)
        merged.left = node1
        merged.right = node2
        
        heapq.heappush(heap, merged)
        
    return heapq.heappop(heap)
