import os
import zipfile

def zip_extension():
    zip_filename = "Toughshield.Ai.zip"
    extension_dir = "extension"
    
    if not os.path.exists(extension_dir):
        print(f"Error: {extension_dir} folder not found.")
        return
        
    print("Packaging Toughshield.Ai extension...")
    with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        for root, dirs, files in os.walk(extension_dir):
            for file in files:
                file_path = os.path.join(root, file)
                # Ignore system files
                if file.startswith('.') or '.DS_Store' in file:
                    continue
                # Determine archive path (relative to the extension folder)
                archive_name = os.path.relpath(file_path, extension_dir)
                zip_file.write(file_path, archive_name)
                print(f" -> Added {archive_name}")
                
    print(f"\nSuccessfully created: {zip_filename} in the project root!")

if __name__ == "__main__":
    zip_extension()
