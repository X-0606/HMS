FROM node:18-alpine3.17

WORKDIR /app

COPY package*.json .

RUN npm ci --only=production && \
    npm cache clean --force

RUN rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/bin/npm \
           /usr/local/bin/npx


COPY ./backend ./backend


EXPOSE 5000 

CMD["node" ,"backend/server.js"] 

