import sys
import os

print(f"Executable: {sys.executable}")
print(f"CWD: {os.getcwd()}")
print("Path:")
for p in sys.path:
    print(f"  {p}")

try:
    import groq
    print(f"Groq imported successfully: {groq.__file__}")
except ImportError as e:
    print(f"Groq import failed: {e}")

try:
    import google.generativeai
    print(f"Gemini imported successfully")
except ImportError as e:
    print(f"Gemini import failed: {e}")
