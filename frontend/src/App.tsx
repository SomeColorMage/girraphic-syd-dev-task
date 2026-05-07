import { useEffect, useRef, useState } from "react";

function App() {
  // Add frontend functionality and components here, e.g. WebSocket connection, state management, etc.
  const [symbols, setSymbols] = useState([]);
  const ws = useRef(null);
  
  useEffect(() => {
    connect();
  }, []);

  function connect() {
    const socket = new WebSocket("ws://localhost:8080/ws");

    socket.onopen = () => {
      socket.send("update");
    }

    socket.onmessage = (event) => {
      try { 
        const snapshots = JSON.parse(event.data).snapshots;
        const newSymbols = [];
        
        for(let symbol in snapshots) {
          newSymbols.push(snapshots[symbol]);
        }
        setSymbols(newSymbols);
      } catch {
        console.log(event.data);
      }
    }

    socket.onclose = () => {
      console.log("Socket closed, reconnecting in 1 second...");
      setTimeout(function() {
        connect()
      }, 1000);
    }

    ws.current = socket;

    return() => socket.close();
  }

  function update() {
    ws.current?.send("update");
  };

  return (
    <div className="min-h-screen min-w-screen bg-neutral-900 text-white p-8 font-mono">
      <header className="mb-8 border-b border-neutral-700 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-yellow-500">
            GIRRAPHIC SYDNEY <span className="text-white">LIVE</span>
          </h1>
          <p className="text-sm text-neutral-400">Broadcast Data Panel</p>
          <button className="bg-yellow-500 text-black rounded-sm p-2 mt-2" onClick={update}>
            Update
          </button>
        </div>
      </header>
      <SymbolsList symbols={symbols} ws={ws} />
    </div>
  );
}

function SymbolsList({symbols, ws}) {
  if(!symbols.length)
    return (
      <main>
        <div>Waiting for data...</div>
      </main>
      );
  else
    return (
      <main>
        {symbols.map(symbol =>
          <SymbolTable symbol={symbol} ws={ws} />
        )}
      </main>
    );
}

function SymbolTable({symbol, ws}) {

  function handleClick() {
    ws.current?.send(`RENDER_GRAPHIC*SCENE=LOWER_THIRD*SYMBOL=${symbol.symbol}*CATEGORY=${symbol.category}*OPEN=${symbol.open}*HIGH=${symbol.high}*LOW=${symbol.low}*CLOSE=${symbol.close}*CHANGE=${symbol.change}*DIRECTION=${symbol.direction}`);
  }
  
  return (
    <div key={symbol.symbol}>
      <table>
        <tbody>
          <tr>
            <td rowSpan={3} width={225} className="text-5xl font-bold text-yellow-500">{symbol.symbol}</td>
            <td rowSpan={3} width={225} className="text-4xl font-bold text-white">{symbol.close}</td>
            {symbol.direction === "UP" ? (
              <td rowSpan={3} width={225} className="text-4xl font-bold text-green-500">({symbol.change})</td>
            ) : symbol.direction === "DOWN" ? (
              <td rowSpan={3} width={225} className="text-4xl font-bold text-red-500">({symbol.change})</td>
            ) : (
              <td rowSpan={3} width={225} className="text-4xl font-bold text-yellow-500">({symbol.change})</td>
            )}
            <td width={160} className="text-base text-white">OPEN: {symbol.open}</td>
            <td rowSpan={3}>
              <button className="bg-yellow-500 text-black rounded-sm p-4 m-4" onClick={handleClick}>
                Send to Air
              </button>
            </td>
          </tr>
          <tr>
            <td className="text-base text-white">HIGH: {symbol.high}</td>
          </tr>
          <tr>
            <td className="text-base text-white">LOW: {symbol.low}</td>
          </tr>
          <tr>
            <td colSpan={5} className="text-sm text-neutral-400">Last updated {symbol.last_updated}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default App;
