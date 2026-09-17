FROM node:20-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy rest of the application files
COPY . .

# Expose API port and Debug port
EXPOSE 5000
EXPOSE 9229

# Run using the debug script (or nodemon --inspect=0.0.0.0:9229 server.js)
CMD ["npm", "run", "debug"]