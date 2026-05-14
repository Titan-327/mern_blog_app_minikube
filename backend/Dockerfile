# Use a lightweight Node image
FROM node:20-alpine

# Create app directory
WORKDIR /usr/src/app

# Copy dependency manifests
COPY package*.json ./

# Install production dependencies only
RUN npm install --omit=dev

# Copy the rest of your application code
COPY . .

# Expose backend port
EXPOSE 5000

# Run the app
CMD ["npm", "start"]