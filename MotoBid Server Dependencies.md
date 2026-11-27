# Running MotoBid

## Start the game server

1. Install Node.js 18 or newer.
2. Open a terminal in the project folder.
3. Run `npm install` once, then run `npm start`.
4. Open `http://localhost:3000` in your browser.

The server stores active rooms in memory. Keep it running for the whole game.
Restarting the server closes all active rooms.

## Invite other players

All players must open the same server address. For players on the same local
network, use the host computer's local IP address, for example
`http://192.168.1.20:3000`, instead of `localhost`. Then create a room and share
its five-character team code.

To let players join over the internet, host this Node.js project on a server
that permits inbound HTTP and WebSocket traffic on the configured port. Set
`PORT` if the hosting platform provides a port environment variable.

## Deploy on Render

1. Push the project files to a GitHub repository.
2. In Render, choose **New → Blueprint** and connect that repository.
3. Render reads `render.yaml` and creates the MotoBid web service.
4. Wait for the deploy to finish, then open the `onrender.com` URL shown by
   Render and share that URL and a room code with your players.

The included free plan is suitable for trying the game. It may spin down after
inactivity, and a server restart clears active rooms. Upgrade the service to an
always-on paid instance for more reliable live games. Keep a single service
instance because rooms are stored in that server's memory.
