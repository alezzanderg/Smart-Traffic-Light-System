import React from 'react';

type TrafficState = 'Red' | 'Yellow' | 'Green';

interface TrafficLightProps {
  id: number;
  state: TrafficState;
  timer: number;
  kind?: 'Vehicle' | 'Pedestrian';
}

const TrafficLight: React.FC<TrafficLightProps> = ({ id, state, timer, kind = 'Vehicle' }) => {
  const getOpacity = (color: TrafficState) => {
    return state === color ? 1 : 0.3;
  };

  return (
    <div className="flex flex-col items-center p-4 bg-gray-800 rounded-lg shadow-lg w-32">
      <div className="text-white font-bold mb-2">Node {id}</div>
      <div className="flex flex-col gap-3 p-4 bg-gray-900 rounded-lg border-4 border-gray-800 shadow-2xl relative">
        {/* Hood/Visor effect */}
        <div className="absolute -top-2 left-0 right-0 h-4 bg-gray-800 rounded-t-lg z-0"></div>
        
        {kind === 'Pedestrian' ? (
           <>
            <div className={`w-16 h-16 rounded-full border-4 border-gray-950 flex items-center justify-center transition-all duration-300 ${
              state === 'Red' 
                ? 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.6)] scale-105' 
                : 'bg-red-950 opacity-40'
            }`}>
               {/* Stop Hand Icon */}
               <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" viewBox="0 0 20 20" fill="currentColor">
                 <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
               </svg>
            </div>
            
            <div className={`w-16 h-16 rounded-full border-4 border-gray-950 flex items-center justify-center transition-all duration-300 ${
              state === 'Green' 
                ? 'bg-green-500 shadow-[0_0_30px_rgba(34,197,94,0.6)] scale-105' 
                : 'bg-green-950 opacity-40'
            }`}>
               {/* Walk Icon */}
               <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" viewBox="0 0 20 20" fill="currentColor">
                 <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
               </svg>
            </div>
           </>
        ) : (
          <>
            <div className={`w-16 h-16 rounded-full border-4 border-gray-950 transition-all duration-300 ${
              state === 'Red' 
                ? 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.6)] scale-105' 
                : 'bg-red-950 opacity-40'
            }`} />
            
            <div className={`w-16 h-16 rounded-full border-4 border-gray-950 transition-all duration-300 ${
              state === 'Yellow' 
                ? 'bg-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.6)] scale-105' 
                : 'bg-yellow-950 opacity-40'
            }`} />
            
            <div className={`w-16 h-16 rounded-full border-4 border-gray-950 transition-all duration-300 ${
              state === 'Green' 
                ? 'bg-green-500 shadow-[0_0_30px_rgba(34,197,94,0.6)] scale-105' 
                : 'bg-green-950 opacity-40'
            }`} />
          </>
        )}
      </div>
      <div className="mt-2 text-xl font-mono text-white bg-gray-900 px-2 py-1 rounded">
        {timer}s
      </div>
    </div>
  );
};

export default TrafficLight;
