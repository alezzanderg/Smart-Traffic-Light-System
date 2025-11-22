import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import TrafficLight from './TrafficLight';

type TrafficState = 'Red' | 'Yellow' | 'Green';

interface TrafficLightNodeData extends Record<string, unknown> {
  id: number;
  intersection_id: number;
  address: number;
  name: string;
  kind: 'Vehicle' | 'Pedestrian';
  state: TrafficState;
  timer: number;
}

const TrafficLightNode = ({ data }: NodeProps<any>) => {
  const trafficData = data as unknown as TrafficLightNodeData;

  return (
    <div className="react-flow__node-default p-0 border-none bg-transparent shadow-none flex flex-col items-center">
      <Handle type="target" position={Position.Top} className="!bg-gray-500" />
      <div className="mb-2 px-3 py-1 bg-gray-800 text-white text-sm font-bold rounded-full border border-gray-600 shadow-md flex flex-col items-center">
        <span>{trafficData.name}</span>
        <span className="text-xs text-gray-400">Int: {trafficData.intersection_id} | Addr: {trafficData.address}</span>
      </div>
      <TrafficLight 
        id={trafficData.id} 
        state={trafficData.state} 
        timer={trafficData.timer}
        kind={trafficData.kind}
      />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-500" />
    </div>
  );
};

export default memo(TrafficLightNode);
