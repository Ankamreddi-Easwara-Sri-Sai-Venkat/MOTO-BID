// MotoBid Real-Time Multiplayer Backend Server (Node.js + Express + Socket.io)
// Run with: npm install && npm start

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 3000;

// Serve static frontend files (e.g. index.html) from the same directory if present
app.use(express.static(path.join(__dirname)));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', activeRooms: Object.keys(rooms).length });
});

// ==================== GAME CATALOG & CONSTANTS ====================
const BIKE_COLORS = ['#ff5500', '#00f5d4', '#a855f7', '#eab308', '#ec4899', '#10b981'];
const STARTING_CASH = 1500;
const BASE_SPEED = 100;

const PARTS_CATALOG = [
  // Inline / Straight Engines (2, 3, 4, 5, 6-Cylinder)
  { id: 'eng_inl_2', category: 'Engine', arch: 'Inline / Straight', version: 'Inline-2 (Parallel Twin)', name: 'Inline-2 Parallel Twin 700cc Engine', boost: 16, rating: 6.2, rarity: 'Street' },
  { id: 'eng_inl_3', category: 'Engine', arch: 'Inline / Straight', version: 'Inline-3 (Triple)', name: 'Inline-3 Crossplane Triple 900cc Engine', boost: 22, rating: 7.4, rarity: 'Sport' },
  { id: 'eng_inl_4', category: 'Engine', arch: 'Inline / Straight', version: 'Inline-4 (Superbike)', name: 'Inline-4 1000cc Superbike Engine', boost: 28, rating: 8.2, rarity: 'Epic' },
  { id: 'eng_inl_5', category: 'Engine', arch: 'Inline / Straight', version: 'Inline-5 (5-Cylinder)', name: 'Inline-5 Turbocharged Track Engine', boost: 33, rating: 8.8, rarity: 'Epic' },
  { id: 'eng_inl_6', category: 'Engine', arch: 'Inline / Straight', version: 'Inline-6 (6-Cylinder)', name: 'Inline-6 1600cc Turbine-Smooth Engine', boost: 37, rating: 9.2, rarity: 'Legendary' },

  // V Engines (V6, V8, V10, V12)
  { id: 'eng_v_6', category: 'Engine', arch: 'V Engine', version: 'V6 (60° V-Twin-Bank)', name: 'Compact 60° V6 Race Engine', boost: 31, rating: 8.5, rarity: 'Epic' },
  { id: 'eng_v_8', category: 'Engine', arch: 'V Engine', version: 'V8 (Crossplane V8)', name: '90° Billet V8 Drag-Spec Engine', boost: 38, rating: 9.3, rarity: 'Legendary' },
  { id: 'eng_v_10', category: 'Engine', arch: 'V Engine', version: 'V10 (Formula-Spec)', name: 'High-Revving 18,000 RPM V10 Engine', boost: 43, rating: 9.6, rarity: 'Legendary' },
  { id: 'eng_v_12', category: 'Engine', arch: 'V Engine', version: 'V12 (65° Prototype)', name: '65° Titanium V12 Hyper-Bike Engine', boost: 47, rating: 9.8, rarity: 'Legendary' },

  // Flat / Boxer Engines (Flat-4, Flat-6)
  { id: 'eng_flt_4', category: 'Engine', arch: 'Flat / Boxer', version: 'Flat-4 (Boxer-4)', name: 'Flat-4 (Boxer-4) Low-CG Engine', boost: 25, rating: 7.9, rarity: 'Sport' },
  { id: 'eng_flt_6', category: 'Engine', arch: 'Flat / Boxer', version: 'Flat-6 (Boxer-6)', name: 'Flat-6 (Boxer-6) Twin-Cam Engine', boost: 34, rating: 9.0, rarity: 'Legendary' },

  // W Engines (W8, W12, W16)
  { id: 'eng_w_8', category: 'Engine', arch: 'W Engine', version: 'W8 (Multi-Bank)', name: 'Compact Multi-Bank W8 Engine', boost: 40, rating: 9.4, rarity: 'Legendary' },
  { id: 'eng_w_12', category: 'Engine', arch: 'W Engine', version: 'W12 (Twin-VR6 Bank)', name: 'Quad-Cam W12 Hyper-Torque Engine', boost: 46, rating: 9.7, rarity: 'Legendary' },
  { id: 'eng_w_16', category: 'Engine', arch: 'W Engine', version: 'W16 (Quad-Scroll)', name: '8.0L W16 Quad-Bank Apex Engine', boost: 52, rating: 10.0, rarity: 'Legendary' },

  // Remaining 12 Bike Categories
  { id: 'sil_v1', category: 'Silencer', version: 'v1.0 Slip-On', name: 'Steel Sport Slip-On Silencer', boost: 10, rating: 5.8, rarity: 'Street' },
  { id: 'sil_v2', category: 'Silencer', version: 'v2.0 Twin-Pipe', name: 'Dual-Exit Stainless Silencer', boost: 16, rating: 7.4, rarity: 'Sport' },
  { id: 'sil_v3', category: 'Silencer', version: 'v3.0 Carbon', name: 'Akrapovic Carbon Pro Silencer', boost: 23, rating: 8.8, rarity: 'Epic' },
  { id: 'sil_v4', category: 'Silencer', version: 'v4.0 GP Shorty', name: 'Full Titanium GP Shorty Silencer', boost: 29, rating: 9.5, rarity: 'Legendary' },

  { id: 'trb_v1', category: 'Turbo', version: 'v1.0 Compact', name: 'Low-Boost Street Turbo', boost: 18, rating: 7.1, rarity: 'Sport' },
  { id: 'trb_v2', category: 'Turbo', version: 'v2.0 Twin-Scroll', name: 'Twin-Scroll Ball-Bearing Turbo', boost: 28, rating: 8.7, rarity: 'Epic' },
  { id: 'trb_v3', category: 'Turbo', version: 'v3.0 Billet', name: 'Billet Ceramic-Ball Hyper Turbo', boost: 37, rating: 9.6, rarity: 'Legendary' },

  { id: 'gbx_v1', category: 'Gearbox', version: 'v1.0 Quickshift', name: 'Street Quickshifter Kit', boost: 11, rating: 6.4, rarity: 'Street' },
  { id: 'gbx_v2', category: 'Gearbox', version: 'v2.0 Close-Ratio', name: '6-Speed Close-Ratio Race Gearbox', boost: 19, rating: 8.2, rarity: 'Epic' },
  { id: 'gbx_v3', category: 'Gearbox', version: 'v3.0 Seamless', name: 'MotoGP Seamless-Shift Gearbox', boost: 26, rating: 9.3, rarity: 'Legendary' },

  { id: 'ecu_v1', category: 'ECU', version: 'v1.0 Stage-1', name: 'Stage-1 Piggyback Fuel Tuner', boost: 12, rating: 6.5, rarity: 'Street' },
  { id: 'ecu_v2', category: 'ECU', version: 'v2.0 Race ECU', name: 'Programmable Standalone Race ECU', boost: 20, rating: 8.3, rarity: 'Epic' },
  { id: 'ecu_v3', category: 'ECU', version: 'v3.0 Telemetry AI', name: 'Magneti Marelli Factory GP ECU', boost: 27, rating: 9.4, rarity: 'Legendary' },

  { id: 'aer_v1', category: 'Aero', version: 'v1.0 Windscreen', name: 'Double-Bubble Race Windscreen', boost: 10, rating: 6.1, rarity: 'Street' },
  { id: 'aer_v2', category: 'Aero', version: 'v2.0 Track Body', name: 'Fiberglass Full Track Fairing', boost: 18, rating: 7.9, rarity: 'Sport' },
  { id: 'aer_v3', category: 'Aero', version: 'v3.0 Carbon Winglets', name: 'Wind-Tunnel Carbon Downforce Fairing', boost: 26, rating: 9.2, rarity: 'Legendary' },

  { id: 'frm_v1', category: 'Frame', version: 'v1.0 Braced', name: 'Chromoly Reinforced Trellis Frame', boost: 12, rating: 6.6, rarity: 'Street' },
  { id: 'frm_v2', category: 'Frame', version: 'v2.0 Twin-Spar', name: 'CNC Billet Aluminum Twin-Spar Frame', boost: 20, rating: 8.4, rarity: 'Epic' },
  { id: 'frm_v3', category: 'Frame', version: 'v3.0 Monocoque', name: 'Autoclave Carbon Monocoque Frame', boost: 28, rating: 9.5, rarity: 'Legendary' },

  { id: 'whl_v1', category: 'Wheels', version: 'v1.0 Flow-Formed', name: 'Lightweight Alloy Sport Wheels', boost: 10, rating: 6.3, rarity: 'Street' },
  { id: 'whl_v2', category: 'Wheels', version: 'v2.0 Forged Alu', name: 'Marchesini Forged Aluminum Wheels', boost: 17, rating: 8.0, rarity: 'Sport' },
  { id: 'whl_v3', category: 'Wheels', version: 'v3.0 Carbon BST', name: 'BST Woven Carbon Fiber Wheels', boost: 25, rating: 9.3, rarity: 'Legendary' },

  { id: 'tir_v1', category: 'Tires', version: 'v1.0 Hypersport', name: 'Dual-Compound Hypersport Tires', boost: 11, rating: 6.8, rarity: 'Sport' },
  { id: 'tir_v2', category: 'Tires', version: 'v2.0 Qualifying Slick', name: 'Soft-Compound MotoGP Qualifying Slicks', boost: 21, rating: 9.1, rarity: 'Legendary' },

  { id: 'sus_v1', category: 'Suspension', version: 'v1.0 Cartridge', name: 'Adjustable Race Fork Cartridges', boost: 10, rating: 6.4, rarity: 'Street' },
  { id: 'sus_v2', category: 'Suspension', version: 'v2.0 Ohlins Gas', name: 'Ohlins FGR Pressurized Gas Forks', boost: 19, rating: 9.0, rarity: 'Legendary' },

  { id: 'brk_v1', category: 'Brakes', version: 'v1.0 Sintered', name: '4-Piston Radial Sintered Brakes', boost: 9, rating: 6.0, rarity: 'Street' },
  { id: 'brk_v2', category: 'Brakes', version: 'v2.0 Brembo GP4', name: 'Brembo GP4-RR Carbon-Ceramic Kit', boost: 18, rating: 9.0, rarity: 'Legendary' },

  { id: 'int_v1', category: 'Intake', version: 'v1.0 High-Flow', name: 'K&N High-Flow Velocity Stacks', boost: 11, rating: 6.7, rarity: 'Sport' },
  { id: 'int_v2', category: 'Intake', version: 'v2.0 Carbon Duct', name: 'Pressurized Carbon Ram-Air Box', boost: 21, rating: 9.1, rarity: 'Legendary' },

  { id: 'nos_v1', category: 'Nitro', version: 'v1.0 Dry Shot', name: '50-Shot Dry Nitrous Oxide Kit', boost: 22, rating: 7.8, rarity: 'Sport' },
  { id: 'nos_v2', category: 'Nitro', version: 'v2.0 Wet Dual', name: '100-Shot Wet Dual-Fogger NOS', boost: 33, rating: 9.0, rarity: 'Epic' },
  { id: 'nos_v3', category: 'Nitro', version: 'v3.0 Cryo Purge', name: 'Cryo-Cooled Direct-Port Hyper NOS', boost: 45, rating: 9.9, rarity: 'Legendary' }
];

// ==================== IN-MEMORY ROOM STORE & TIMERS ====================
const rooms = {};
const roomTimers = {};

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return rooms[code] ? generateRoomCode() : code;
}

function generatePartsStream(count = 150) {
  const target = Math.max(150, Number(count) || 150);
  const stream = [...PARTS_CATALOG].sort(() => Math.random() - 0.5);
  while (stream.length < target) {
    const batch = [...PARTS_CATALOG].sort(() => Math.random() - 0.5);
    for (const item of batch) {
      if (stream.length >= target) break;
      stream.push({ ...item });
    }
  }
  return stream;
}

function computeBikeStats(parts = []) {
  const slotMap = {};
  for (const pt of parts) {
    if (!pt || !pt.category) continue;
    if (!slotMap[pt.category] || pt.boost > slotMap[pt.category].boost) {
      slotMap[pt.category] = pt;
    }
  }
  let boostSum = 0;
  Object.values(slotMap).forEach(pt => {
    boostSum += (pt.boost || 0);
  });
  return {
    speed: BASE_SPEED + boostSum,
    slotMap
  };
}

function emitRoom(code) {
  const room = rooms[code];
  if (!room) return;
  io.to(code).emit('room_update', room);
}

function clearRoomLoop(code) {
  if (roomTimers[code]) {
    clearInterval(roomTimers[code]);
    delete roomTimers[code];
  }
}

function startServerAuctionLoop(code) {
  clearRoomLoop(code);

  roomTimers[code] = setInterval(() => {
    const room = rooms[code];
    if (!room || room.status !== 'auction' || room.isPaused || room.partSoldBanner) return;

    const now = Date.now();
    if (now >= room.roundEndsAt) {
      const part = room.partsQueue[room.currentPartIndex];
      let banner = {
        sold: false,
        winnerName: 'Unsold',
        partName: part ? `${part.name} (${part.version})` : 'Part',
        amount: 0,
        boost: part ? part.boost : 0
      };
      let feedMsg = `${part.name} (${part.version}) went unsold.`;

      if (room.highestBidderId && room.players[room.highestBidderId]) {
        const winner = room.players[room.highestBidderId];
        winner.cash = Math.max(0, winner.cash - room.currentBid);
        winner.parts = [...(winner.parts || []), part];
        winner.speed = computeBikeStats(winner.parts).speed;

        banner = {
          sold: true,
          winnerName: winner.name,
          partName: `${part.name} (${part.version})`,
          amount: room.currentBid,
          boost: part.boost
        };
        feedMsg = `SOLD! ${winner.name} bought ${part.name} (${part.version}) for $${room.currentBid} → ${winner.speed} km/h!`;
      }

      room.partSoldBanner = banner;
      room.feed = [feedMsg, ...(room.feed || [])].slice(0, 20);
      emitRoom(code);

      setTimeout(() => {
        const latest = rooms[code];
        if (!latest || latest.status !== 'auction') return;
        const nextIdx = latest.currentPartIndex + 1;
        if (nextIdx >= latest.partsQueue.length) {
          latest.status = 'finished';
          latest.isPaused = false;
          latest.partSoldBanner = null;
          clearRoomLoop(code);
          emitRoom(code);
        } else {
          latest.currentPartIndex = nextIdx;
          latest.currentBid = 0;
          latest.highestBidderId = null;
          latest.highestBidderName = null;
          latest.roundEndsAt = Date.now() + 12000;
          latest.partSoldBanner = null;
          emitRoom(code);
        }
      }, 2400);
    }
  }, 400);
}

function removePlayerFromRoom(code, playerId) {
  const room = rooms[code];
  if (!room || !playerId || !room.players[playerId]) return;

  if (!room.players[playerId].isBot) delete room.players[playerId];
  const remainingHumans = Object.values(room.players).filter(player => !player.isBot);
  if (remainingHumans.length === 0) {
    clearRoomLoop(code);
    delete rooms[code];
    return;
  }

  if (room.hostId === playerId) {
    room.hostId = remainingHumans[0].id;
    room.feed = [`Host disconnected — ${remainingHumans[0].name} is now room host.`, ...(room.feed || [])].slice(0, 20);
  }
  emitRoom(code);
}

// ==================== SOCKET.IO EVENT HANDLERS ====================
io.on('connection', (socket) => {
  let currentRoomCode = null;
  let currentPlayerId = null;

  socket.on('create_room', ({ playerName, playerId }, ack) => {
    try {
      if (currentRoomCode) {
        socket.leave(currentRoomCode);
        removePlayerFromRoom(currentRoomCode, currentPlayerId);
      }
      const code = generateRoomCode();
      const pid = playerId || socket.id;
      currentRoomCode = code;
      currentPlayerId = pid;

      rooms[code] = {
        code,
        hostId: pid,
        status: 'lobby',
        isPaused: false,
        pausedRemainingMs: 0,
        createdAt: Date.now(),
        partsQueue: [],
        currentPartIndex: 0,
        currentBid: 0,
        highestBidderId: null,
        highestBidderName: null,
        roundEndsAt: 0,
        partSoldBanner: null,
        feed: [],
        players: {
          [pid]: {
            id: pid,
            socketId: socket.id,
            name: (playerName || 'HostRacer').slice(0, 16),
            isBot: false,
            cash: STARTING_CASH,
            speed: BASE_SPEED,
            parts: [],
            color: BIKE_COLORS[0]
          }
        }
      };

      socket.join(code);
      emitRoom(code);
      if (typeof ack === 'function') ack({ ok: true, code, room: rooms[code] });
    } catch (err) {
      if (typeof ack === 'function') ack({ ok: false, error: 'Failed to create room.' });
    }
  });

  socket.on('join_room', ({ code, playerName, playerId }, ack) => {
    try {
      const normCode = (code || '').trim().toUpperCase();
      const room = rooms[normCode];
      if (!room) {
        return ack && ack({ ok: false, error: `No room found with code "${normCode}".` });
      }
      const pid = playerId || socket.id;
      const playerCount = Object.keys(room.players).length;

      if (!room.players[pid] && playerCount >= 6) {
        return ack && ack({ ok: false, error: 'Room is full (max 6 racers).' });
      }
      if (room.status !== 'lobby' && !room.players[pid]) {
        return ack && ack({ ok: false, error: 'Auction already in progress.' });
      }

      if (currentRoomCode && currentRoomCode !== normCode) {
        socket.leave(currentRoomCode);
        removePlayerFromRoom(currentRoomCode, currentPlayerId);
      }
      currentRoomCode = normCode;
      currentPlayerId = pid;

      if (!room.players[pid]) {
        room.players[pid] = {
          id: pid,
          socketId: socket.id,
          name: (playerName || 'Racer').slice(0, 16),
          isBot: false,
          cash: STARTING_CASH,
          speed: BASE_SPEED,
          parts: [],
          color: BIKE_COLORS[playerCount % BIKE_COLORS.length]
        };
      } else {
        room.players[pid].socketId = socket.id;
      }

      socket.join(normCode);
      emitRoom(normCode);
      if (typeof ack === 'function') ack({ ok: true, code: normCode, room });
    } catch (err) {
      if (typeof ack === 'function') ack({ ok: false, error: 'Could not join room.' });
    }
  });

  socket.on('leave_room', ({ code }, ack) => {
    const normCode = (code || '').trim().toUpperCase();
    if (currentRoomCode !== normCode) {
      return ack && ack({ ok: false, error: 'You are not in that room.' });
    }

    socket.leave(normCode);
    removePlayerFromRoom(normCode, currentPlayerId);
    currentRoomCode = null;
    currentPlayerId = null;
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('add_bot', ({ code }, ack) => {
    code = (code || '').trim().toUpperCase();
    const room = rooms[code];
    if (!room || currentRoomCode !== code || room.hostId !== currentPlayerId) {
      return ack && ack({ ok: false, error: 'Only the room host can add AI racers.' });
    }
    const count = Object.keys(room.players).length;
    if (count >= 6) return ack && ack({ ok: false, error: 'Max 6 racers per room.' });

    const botNames = ['TurboBot', 'NitroAI', 'ApexBot', 'VeloceAI', 'TorqueBot'];
    const used = new Set(Object.values(room.players).map(p => p.name));
    const botName = botNames.find(n => !used.has(n)) || `BotRacer_${count + 1}`;
    const botId = `bot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    room.players[botId] = {
      id: botId,
      socketId: null,
      name: botName,
      isBot: true,
      cash: STARTING_CASH,
      speed: BASE_SPEED,
      parts: [],
      color: BIKE_COLORS[count % BIKE_COLORS.length]
    };

    emitRoom(code);
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('start_auction', ({ code, partsCount }, ack) => {
    code = (code || '').trim().toUpperCase();
    const room = rooms[code];
    if (!room || currentRoomCode !== code || room.hostId !== currentPlayerId) {
      return ack && ack({ ok: false, error: 'Only the room host can start the auction.' });
    }
    const list = Object.values(room.players);
    if (list.length < 2) {
      return ack && ack({ ok: false, error: 'Need at least 2 racers to start.' });
    }

    const partsQueue = generatePartsStream(partsCount || 150);
    list.forEach((p, i) => {
      p.cash = STARTING_CASH;
      p.speed = BASE_SPEED;
      p.parts = [];
      p.color = p.color || BIKE_COLORS[i % BIKE_COLORS.length];
    });

    room.status = 'auction';
    room.isPaused = false;
    room.pausedRemainingMs = 0;
    room.partsQueue = partsQueue;
    room.currentPartIndex = 0;
    room.currentBid = 0;
    room.highestBidderId = null;
    room.highestBidderName = null;
    room.roundEndsAt = Date.now() + 12000;
    room.partSoldBanner = null;
    room.feed = [`Auction started on server! ${partsQueue.length} parts queued.`];

    startServerAuctionLoop(code);
    emitRoom(code);
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('place_bid', ({ code, amount, bidderId }, ack) => {
    code = (code || '').trim().toUpperCase();
    const room = rooms[code];
    if (!room || currentRoomCode !== code || room.status !== 'auction' || room.isPaused || room.partSoldBanner) {
      return ack && ack({ ok: false, error: 'Bidding is not active.' });
    }
    const pid = bidderId || currentPlayerId;
    const bidder = room.players[pid];
    if (!bidder) return ack && ack({ ok: false, error: 'Racer not found.' });
    if (pid !== currentPlayerId && (room.hostId !== currentPlayerId || !bidder.isBot)) {
      return ack && ack({ ok: false, error: 'You cannot bid for that racer.' });
    }
    if (!bidder.isBot && bidder.socketId !== socket.id) {
      return ack && ack({ ok: false, error: 'This racer is connected from another client.' });
    }
    if (bidder.isBot && pid === currentPlayerId) {
      return ack && ack({ ok: false, error: 'AI racers cannot submit their own bids.' });
    }

    const minRequired = room.currentBid === 0 ? 20 : room.currentBid + 10;
    const bidVal = Number(amount);
    if (!bidVal || bidVal < minRequired) {
      return ack && ack({ ok: false, error: `Minimum bid is $${minRequired}.` });
    }
    if (bidVal > bidder.cash) {
      return ack && ack({ ok: false, error: 'Insufficient cash.' });
    }
    if (room.highestBidderId === pid) {
      return ack && ack({ ok: false, error: 'You already hold the highest bid.' });
    }

    const part = room.partsQueue[room.currentPartIndex];
    room.currentBid = bidVal;
    room.highestBidderId = pid;
    room.highestBidderName = bidder.name;
    room.roundEndsAt = Math.max(room.roundEndsAt, Date.now() + 5000);
    room.feed = [`${bidder.name} bid $${bidVal} on ${part.name} (${part.version})`, ...(room.feed || [])].slice(0, 20);

    emitRoom(code);
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('select_engine_lot', ({ code, engineId, playerName }, ack) => {
    code = (code || '').trim().toUpperCase();
    const room = rooms[code];
    if (!room || currentRoomCode !== code || !room.players[currentPlayerId] || room.status !== 'auction') {
      return ack && ack({ ok: false, error: 'The auction is not available.' });
    }
    const chosen = PARTS_CATALOG.find(p => p.id === engineId);
    if (!chosen) return ack && ack({ ok: false, error: 'That engine was not found.' });

    if (room.currentBid === 0 && !room.partSoldBanner && !room.isPaused) {
      room.partsQueue[room.currentPartIndex] = { ...chosen };
      room.roundEndsAt = Date.now() + 12000;
      room.feed = [`🔧 ${playerName || 'Racer'} put ${chosen.name} on the active block!`, ...(room.feed || [])].slice(0, 20);
    } else {
      const idx = Math.min(room.partsQueue.length, room.currentPartIndex + 1);
      room.partsQueue.splice(idx, 0, { ...chosen });
      room.feed = [`🔧 ${playerName || 'Racer'} queued ${chosen.name} for Lot #${idx + 1}!`, ...(room.feed || [])].slice(0, 20);
    }
    emitRoom(code);
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('pause_bid', ({ code }, ack) => {
    code = (code || '').trim().toUpperCase();
    const room = rooms[code];
    if (!room || currentRoomCode !== code || room.hostId !== currentPlayerId || room.status !== 'auction' || room.isPaused) {
      return ack && ack({ ok: false, error: 'Bidding cannot be paused right now.' });
    }
    room.isPaused = true;
    room.pausedRemainingMs = Math.max(2000, room.roundEndsAt - Date.now());
    room.feed = ['⏸ Host paused bidding.', ...(room.feed || [])].slice(0, 20);
    emitRoom(code);
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('resume_bid', ({ code }, ack) => {
    code = (code || '').trim().toUpperCase();
    const room = rooms[code];
    if (!room || currentRoomCode !== code || room.hostId !== currentPlayerId || room.status !== 'auction' || !room.isPaused) {
      return ack && ack({ ok: false, error: 'Bidding cannot be resumed right now.' });
    }
    room.isPaused = false;
    room.roundEndsAt = Date.now() + (room.pausedRemainingMs || 8000);
    room.pausedRemainingMs = 0;
    room.feed = ['▶ Host resumed bidding!', ...(room.feed || [])].slice(0, 20);
    emitRoom(code);
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('end_race_now', ({ code }, ack) => {
    code = (code || '').trim().toUpperCase();
    const room = rooms[code];
    if (!room || currentRoomCode !== code || room.hostId !== currentPlayerId || room.status !== 'auction') {
      return ack && ack({ ok: false, error: 'The race cannot be ended right now.' });
    }
    clearRoomLoop(code);
    room.status = 'finished';
    room.isPaused = false;
    room.partSoldBanner = null;
    room.feed = ['🏁 Host ended bidding! Final bike speed race started for all racers.', ...(room.feed || [])].slice(0, 20);
    emitRoom(code);
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('disconnect', () => {
    if (!currentRoomCode || !rooms[currentRoomCode]) return;
    removePlayerFromRoom(currentRoomCode, currentPlayerId);
  });
});

server.listen(PORT, () => {
  console.log(`MotoBid server listening on port ${PORT}`);
});