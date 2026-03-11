FROM node:20-alpine

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

RUN npm install

# Copy the rest of the code
COPY . .

# We'll use ts-node-dev for live reloading during development
CMD ["npm","run","dev"]