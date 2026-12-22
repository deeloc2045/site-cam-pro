FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --include=optional
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
