import os
import sys

def main():
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        print("Pillow is not installed. Installing Pillow...")
        return 1

    os.makedirs('icons', exist_ok=True)

    # Generate a gorgeous trackpad/seek icon
    for size in [16, 48, 128]:
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # Outer squircle boundary
        margin = max(1, size // 16)
        radius = size // 4
        
        # Background: premium dark slate
        draw.rounded_rectangle(
            [margin, margin, size - margin, size - margin],
            radius=radius,
            fill='#0F172A',
            outline='#06B6D4',
            width=max(1, size // 24)
        )
        
        # Center coordinates
        center_x = size // 2
        center_y = size // 2
        
        # Draw horizontal swipe arrows representing seeking
        arrow_half = max(1, size // 8)
        spacing = max(1, size // 16)
        
        if size >= 48:
            # Draw double arrows pointing outwards/inwards or showing trackpad touchpoints
            # Left arrow
            draw.polygon([
                (center_x - spacing - arrow_half, center_y),
                (center_x - spacing, center_y - arrow_half),
                (center_x - spacing, center_y + arrow_half)
            ], fill='#06B6D4')
            
            # Right arrow
            draw.polygon([
                (center_x + spacing + arrow_half, center_y),
                (center_x + spacing, center_y - arrow_half),
                (center_x + spacing, center_y + arrow_half)
            ], fill='#06B6D4')
            
            # Subtle swipe lines or trackpad dot indicators
            draw.ellipse(
                [center_x - 2, center_y - 2, center_x + 2, center_y + 2],
                fill='#38BDF8'
            )
        else:
            # Compact version for 16x16 icon
            draw.rectangle(
                [center_x - 5, center_y - 1, center_x + 5, center_y + 1],
                fill='#06B6D4'
            )

        img.save(f'icons/icon-{size}.png')
        print(f'Created icons/icon-{size}.png ({size}x{size})')
    
    return 0

if __name__ == '__main__':
    sys.exit(main())
