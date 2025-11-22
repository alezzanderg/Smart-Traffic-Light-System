'use client';

import { useEffect, useState, useCallback } from 'react';
import { 
  ReactFlow, 
  Background, 
  Controls, 
  useNodesState,
  Node,
  NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import TrafficLightNode from '../components/TrafficLightNode';
import ControlPanel from '../components/ControlPanel';

type TrafficState = 'Red' | 'Yellow' | 'Green';

interface TrafficLightData {
  id: number;
  intersection_id: number;
  address: number;
  name: string;
  kind: 'Vehicle' | 'Pedestrian';
  state: TrafficState;
  timer: number;
  red_duration: number;
  yellow_duration: number;
  green_duration: number;
}

const nodeTypes: NodeTypes = {
  trafficLight: TrafficLightNode as any,
};

const initialNodes: Node[] = [];

export default function Home() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [connected, setConnected] = useState(false);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8081/ws');
    setSocket(ws);

    ws.onopen = () => {
      console.log('Connected to WebSocket');
      setConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const data: TrafficLightData[] = JSON.parse(event.data);
        
        setNodes((nds) => {
          return data.map((light, index) => {
            const existingNode = nds.find((n) => n.id === light.id.toString());
            
            if (existingNode) {
              // Preserve position and selection status
              return {
                ...existingNode,
                data: { ...light },
              };
            }

            // Initial position layout
            const x = (index % 2) * 300 + 100;
            const y = Math.floor(index / 2) * 300 + 100;

            return {
              id: light.id.toString(),
              type: 'trafficLight',
              position: { x, y },
              data: { ...light },
            };
          });
        });

        // Update selected node data if it exists
        if (selectedNode) {
            const updatedData = data.find(d => d.id.toString() === selectedNode.id);
            if (updatedData) {
                setSelectedNode(prev => prev ? { ...prev, data: { ...updatedData } } : null);
            }
        }

        // Update selected node data if it exists
        if (selectedNode) {
            const updatedData = data.find(d => d.id.toString() === selectedNode.id);
            if (updatedData) {
                setSelectedNode(prev => prev ? { ...prev, data: { ...updatedData } } : null);
            }
        }

      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from WebSocket');
      setConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [setNodes]); // Removed selectedNode dependency to avoid re-subscribing

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const handleUpdate = (updates: any) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(updates));
    }
  };

  const addNode = () => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'AddNode', payload: null }));
    }
  };

  const removeNode = () => {
    if (socket && socket.readyState === WebSocket.OPEN && selectedNode) {
      socket.send(JSON.stringify({ type: 'RemoveNode', payload: parseInt(selectedNode.id) }));
      setSelectedNode(null);
    }
  };

  return (
    <main className="h-screen w-screen bg-gray-950 flex flex-col relative">
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <h1 className="text-2xl font-bold text-white tracking-wider mb-2 drop-shadow-md">
          Smart Traffic Light System
        </h1>
        <span className={`px-3 py-1 rounded-full text-sm font-semibold shadow-md ${connected ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
          {connected ? 'System Online' : 'System Offline'}
        </span>
      </div>

      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button 
          onClick={addNode}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded shadow-lg transition-colors"
        >
          Add Light
        </button>
        {selectedNode && (
          <button 
            onClick={removeNode}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded shadow-lg transition-colors"
          >
            Remove Selected
          </button>
        )}
      </div>

      <div className="flex-1 h-full w-full">
        <ReactFlow
          nodes={nodes}
          onNodesChange={onNodesChange}
          nodeTypes={nodeTypes}
          onNodeClick={onNodeClick}
          onPaneClick={() => setSelectedNode(null)}
          fitView
          className="bg-gray-900"
        >
          <Background color="#4b5563" gap={16} />
          <Controls className="bg-white text-black" />
        </ReactFlow>
      </div>

      {selectedNode && (
        <ControlPanel 
          selectedNode={selectedNode} 
          onUpdate={handleUpdate} 
          onClose={() => setSelectedNode(null)}
        />
      )}

      {nodes.length === 0 && connected && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-gray-400 animate-pulse pointer-events-none">
          Waiting for simulation data...
        </div>
      )}
    </main>
  );
}
