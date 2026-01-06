# Todo CLI Application

A simple command-line todo application built with Python.

## Setup with uv (Recommended)

This project uses `uv` for fast dependency management and virtual environment handling.

### Prerequisites
- Python 3.13+
- [uv](https://github.com/astral-sh/uv) installed

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd <repository-name>
   ```

2. **Create and activate virtual environment with uv**
   ```bash
   # Create virtual environment
   uv venv

   # Activate virtual environment
   # On Windows:
   .venv\Scripts\activate
   # On macOS/Linux:
   source .venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   # Install the project in development mode
   uv pip install -e .
   # Or just sync dependencies if you have a lock file
   uv sync
   ```

### Usage

After activating the virtual environment, you can run the application in two ways:

1. **Direct execution:**
   ```bash
   python main.py
   ```

2. **Using the installed script:**
   ```bash
   todo-cli
   ```

## Project Structure
- `specs/todo-logic.md` - Specification for the todo application
- `src/models.py` - Task dataclass definition
- `src/services.py` - Business logic functions
- `src/cli.py` - Command-line interface
- `main.py` - Application entry point
- `pyproject.toml` - Project configuration and dependencies

## Development

To install in development mode:
```bash
uv pip install -e .
```

To run the application during development:
```bash
python main.py
```

## Virtual Environment Management

- Create: `uv venv`
- Activate: `source .venv/bin/activate` (macOS/Linux) or `.venv\Scripts\activate` (Windows)
- Deactivate: `deactivate`
- Remove: `rm -rf .venv` (or `rmdir /s .venv` on Windows)

## Notes

This project uses in-memory storage for tasks. All tasks will be lost when the application is closed.