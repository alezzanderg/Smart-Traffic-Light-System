import React, { useState, useEffect } from 'react';

interface ControlPanelProps {
  selectedNode: any;
  onUpdate: (updates: any) => void;
  onClose: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ selectedNode, onUpdate, onClose }) => {
  const [name, setName] = useState('');
  const [intersectionId, setIntersectionId] = useState(1);
  const [address, setAddress] = useState(0);
  const [kind, setKind] = useState('Vehicle');
  const [redDuration, setRedDuration] = useState(10);
  const [yellowDuration, setYellowDuration] = useState(3);
  const [greenDuration, setGreenDuration] = useState(10);

  useEffect(() => {
    if (selectedNode) {
      setName(selectedNode.data.name || '');
      setIntersectionId(selectedNode.data.intersection_id || 1);
      setAddress(selectedNode.data.address || selectedNode.data.id);
      setKind(selectedNode.data.kind || 'Vehicle');
      setRedDuration(selectedNode.data.red_duration || 10);
      setYellowDuration(selectedNode.data.yellow_duration || 3);
      setGreenDuration(selectedNode.data.green_duration || 10);
    }
  }, [selectedNode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updates = {
      type: 'ConfigUpdate',
      payload: {
        id: selectedNode.data.id,
        intersection_id: parseInt(intersectionId.toString()),
        address: parseInt(address.toString()),
        name,
        kind,
        red_duration: parseInt(redDuration.toString()),
        yellow_duration: parseInt(yellowDuration.toString()),
        green_duration: parseInt(greenDuration.toString()),
      }
    };
    console.log('Sending updates:', updates);
    onUpdate(updates);
  };

  if (!selectedNode) return null;

  return (
    <div className="absolute top-4 right-4 bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700 w-80 text-white z-20">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Configuration</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
      </div>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Intersection ID</label>
          <input
            type="number"
            value={intersectionId}
            onChange={(e) => setIntersectionId(parseInt(e.target.value))}
            className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Address (Group ID)</label>
          <input
            type="number"
            value={address}
            onChange={(e) => setAddress(parseInt(e.target.value))}
            className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Type</label>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          >
            <option value="Vehicle">Vehicle</option>
            <option value="Pedestrian">Pedestrian</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Red Duration (s)</label>
          <input
            type="number"
            value={redDuration}
            onChange={(e) => setRedDuration(parseInt(e.target.value))}
            className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Yellow Duration (s)</label>
          <input
            type="number"
            value={yellowDuration}
            onChange={(e) => setYellowDuration(parseInt(e.target.value))}
            className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Green Duration (s)</label>
          <input
            type="number"
            value={greenDuration}
            onChange={(e) => setGreenDuration(parseInt(e.target.value))}
            className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <button
          type="submit"
          className="mt-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          Apply Changes
        </button>
      </form>
    </div>
  );
};

export default ControlPanel;
