# Stock Market AI Assistant

### Description

This project is built using Fast API that utilizes Alpha Vantage API for stock data and Gemini API to configure the AI assistant.

### Project Structure

### Project Setup

Before running the project make sure your machine is configured with python3 and poetry

To run the project follow these steps:

- run `poetry env activate` to activate venv
- run `poetry install` to install dependencies
- run `poetry run uvicorn src.app:app --reload` to start server on localhost:8000
