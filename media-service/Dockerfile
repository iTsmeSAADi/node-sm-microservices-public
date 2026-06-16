FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

ENV NODE_ENV=dev

EXPOSE 3003

CMD [ "npm", "start" ]