import sys
import os

def sort_env(filepath):
    if not os.path.exists(filepath):
        print(f"File not found: {filepath}")
        return

    with open(filepath, 'r') as f:
        lines = f.readlines()

    # Identify blocks (comments + keys)
    blocks = []
    current_block = []
    
    for line in lines:
        stripped = line.strip()
        if not stripped:
            if current_block:
                blocks.append(current_block)
                current_block = []
            continue
            
        if stripped.startswith('#'):
            if current_block and any('=' in l for l in current_block):
                blocks.append(current_block)
                current_block = [line]
            else:
                current_block.append(line)
        else:
            current_block.append(line)
            
    if current_block:
        blocks.append(current_block)

    # Sort blocks based on the first key found in each block
    def get_key(block):
        for line in block:
            if '=' in line and not line.strip().startswith('#'):
                return line.split('=')[0].strip().lower()
        return "zzzz" # Keep blocks without keys at the end

    blocks.sort(key=get_key)

    with open(filepath, 'w') as f:
        for block in blocks:
            for line in block:
                f.write(line)
            f.write('\n')

if __name__ == "__main__":
    sort_env(sys.argv[1])
