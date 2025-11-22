use futures::{SinkExt, StreamExt};
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tokio::sync::broadcast;
use warp::Filter;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
enum TrafficState {
    Red,
    Yellow,
    Green,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
enum LightKind {
    Vehicle,
    Pedestrian,
    LeftTurn,
    RightTurn,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct TrafficLight {
    id: u32,
    intersection_id: u32,
    address: u32,
    name: String,
    kind: LightKind,
    state: TrafficState,
    timer: u32, // Seconds remaining in current state
    red_duration: u32,
    yellow_duration: u32,
    green_duration: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type", content = "payload")]
enum ClientMessage {
    ConfigUpdate(ConfigUpdate),
    AddNode,
    RemoveNode(u32),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct ConfigUpdate {
    id: u32,
    intersection_id: Option<u32>,
    address: Option<u32>,
    name: Option<String>,
    kind: Option<LightKind>,
    red_duration: Option<u32>,
    yellow_duration: Option<u32>,
    green_duration: Option<u32>,
}

type TrafficLightsDb = Arc<Mutex<HashMap<u32, TrafficLight>>>;

// Global controller states
#[derive(Debug, Clone)]
enum ControllerState {
    GreenPhase,
    YellowPhase,
    AllRedPhase,
}

struct IntersectionState {
    active_address_idx: usize,
    current_state: ControllerState,
    phase_timer: u32,
}

impl IntersectionState {
    fn new() -> Self {
        Self {
            active_address_idx: 0,
            current_state: ControllerState::GreenPhase,
            phase_timer: 10,
        }
    }
}

#[tokio::main]
async fn main() {
    // Initialize traffic lights
    let traffic_lights = Arc::new(Mutex::new(HashMap::new()));
    
    // Create 4 traffic lights with initial states
    {
        // Safe lock handling
        match traffic_lights.lock() {
            Ok(mut lights) => {
                for i in 1..=4 {
                    lights.insert(i, TrafficLight { 
                        id: i, 
                        intersection_id: 1, // Default intersection 1
                        address: if i <= 2 { 1 } else { 2 },
                        name: format!("Node {}", i),
                        kind: LightKind::Vehicle,
                        state: TrafficState::Red, 
                        timer: 10,
                        red_duration: 10,
                        yellow_duration: 3,
                        green_duration: 10,
                    });
                }
            },
            Err(e) => eprintln!("Failed to acquire lock for initialization: {}", e),
        }
    }

    // Channel for broadcasting updates to connected clients
    let (tx, _rx) = broadcast::channel(100);

    // Spawn simulation task
    let lights_clone = traffic_lights.clone();
    let tx_clone = tx.clone();
    tokio::spawn(async move {
        let mut intersection_states: HashMap<u32, IntersectionState> = HashMap::new();
        let all_red_duration = 2; // 2 seconds clearance

        loop {
            tokio::time::sleep(Duration::from_secs(1)).await;
            
            let mut updates = Vec::new();
            {
                match lights_clone.lock() {
                    Ok(mut lights) => {
                        // Group lights by intersection_id
                        let mut lights_by_intersection: HashMap<u32, Vec<u32>> = HashMap::new();
                        for light in lights.values() {
                            lights_by_intersection.entry(light.intersection_id)
                                .or_default()
                                .push(light.id);
                        }

                        // Process each intersection independently
                        for (int_id, light_ids) in lights_by_intersection {
                            let state = intersection_states.entry(int_id).or_insert_with(IntersectionState::new);
                            
                            // Get unique addresses for this intersection
                            let mut addresses: Vec<u32> = light_ids.iter()
                                .filter_map(|id| lights.get(id))
                                .map(|l| l.address)
                                .collect::<HashSet<_>>()
                                .into_iter()
                                .collect();
                            addresses.sort();

                            if !addresses.is_empty() {
                                // Ensure index is valid
                                if state.active_address_idx >= addresses.len() {
                                    state.active_address_idx = 0;
                                    state.current_state = ControllerState::AllRedPhase;
                                    state.phase_timer = all_red_duration;
                                }

                                let mut active_addr = addresses[state.active_address_idx];

                                // Decrement timer
                                if state.phase_timer > 0 {
                                    state.phase_timer -= 1;
                                } else {
                                    // State Transition Logic
                                    match state.current_state {
                                        ControllerState::GreenPhase => {
                                            state.current_state = ControllerState::YellowPhase;
                                            // Use MAX yellow duration from the active group in this intersection
                                            state.phase_timer = light_ids.iter()
                                                .filter_map(|id| lights.get(id))
                                                .filter(|l| l.address == active_addr)
                                                .map(|l| l.yellow_duration)
                                                .max()
                                                .unwrap_or(3);
                                        },
                                        ControllerState::YellowPhase => {
                                            state.current_state = ControllerState::AllRedPhase;
                                            state.phase_timer = all_red_duration;
                                        },
                                        ControllerState::AllRedPhase => {
                                            state.current_state = ControllerState::GreenPhase;
                                            
                                            // 1. Change turn
                                            state.active_address_idx = (state.active_address_idx + 1) % addresses.len();
                                            
                                            // 2. Update active_addr immediately
                                            active_addr = addresses[state.active_address_idx];
                                            
                                            // 3. Calculate time for the NEW address
                                            state.phase_timer = light_ids.iter()
                                                .filter_map(|id| lights.get(id))
                                                .filter(|l| l.address == active_addr)
                                                .map(|l| l.green_duration)
                                                .max()
                                                .unwrap_or(10);
                                        },
                                    }
                                }

                                // Apply state to lights in this intersection
                                for id in light_ids {
                                    if let Some(light) = lights.get_mut(&id) {
                                        if light.address == active_addr {
                                            match state.current_state {
                                                ControllerState::GreenPhase => {
                                                    light.state = TrafficState::Green;
                                                    light.timer = state.phase_timer;
                                                },
                                                ControllerState::YellowPhase => {
                                                    if light.kind == LightKind::Pedestrian {
                                                        // Pedestrians should stop immediately on Yellow
                                                        light.state = TrafficState::Red;
                                                    } else {
                                                        // Vehicles, LeftTurn, RightTurn all get Yellow
                                                        light.state = TrafficState::Yellow;
                                                    }
                                                    light.timer = state.phase_timer;
                                                },
                                                ControllerState::AllRedPhase => {
                                                    light.state = TrafficState::Red;
                                                    light.timer = state.phase_timer;
                                                }
                                            }
                                        } else {
                                            light.state = TrafficState::Red;
                                            light.timer = 0; 
                                        }
                                        updates.push(light.clone());
                                    }
                                }
                            }
                        }
                    },
                    Err(e) => eprintln!("Simulation loop failed to acquire lock: {}", e),
                }
            }

            // Broadcast updates
            if let Err(e) = tx_clone.send(updates) {
                eprintln!("Error broadcasting updates: {}", e);
            }
        }
    });

    // WebSocket route
    let traffic_lights_filter = warp::any().map(move || traffic_lights.clone());
    let tx_filter = warp::any().map(move || tx.clone());

    let ws_route = warp::path("ws")
        .and(warp::ws())
        .and(traffic_lights_filter)
        .and(tx_filter)
        .map(|ws: warp::ws::Ws, db: TrafficLightsDb, tx: broadcast::Sender<Vec<TrafficLight>>| {
            ws.on_upgrade(move |socket| client_connection(socket, db, tx))
        });

    println!("Server started at ws://localhost:8081/ws");
    warp::serve(ws_route).run(([127, 0, 0, 1], 8081)).await;
}

async fn client_connection(ws: warp::ws::WebSocket, db: TrafficLightsDb, tx: broadcast::Sender<Vec<TrafficLight>>) {
    let (mut client_ws_sender, mut client_ws_rcv) = ws.split();
    let mut rx = tx.subscribe();

    // Spawn a task to handle incoming messages from this client
    let db_clone = db.clone();
    tokio::spawn(async move {
        while let Some(result) = client_ws_rcv.next().await {
            match result {
                Ok(msg) => {
                    if let Ok(text) = msg.to_str() {
                        println!("Received message: {}", text);
                        match serde_json::from_str::<ClientMessage>(text) {
                            Ok(ClientMessage::ConfigUpdate(update)) => {
                                match db_clone.lock() {
                                    Ok(mut lights) => {
                                        if let Some(light) = lights.get_mut(&update.id) {
                                            if let Some(int_id) = update.intersection_id {
                                                light.intersection_id = int_id;
                                            }
                                            if let Some(addr) = update.address {
                                                light.address = addr;
                                            }
                                            if let Some(name) = update.name {
                                                light.name = name;
                                            }
                                            if let Some(kind) = update.kind {
                                                light.kind = kind;
                                            }
                                            if let Some(d) = update.red_duration {
                                                light.red_duration = d;
                                            }
                                            if let Some(d) = update.yellow_duration {
                                                light.yellow_duration = d;
                                            }
                                            if let Some(d) = update.green_duration {
                                                light.green_duration = d;
                                            }
                                            println!("Updated light {}: {:?}", light.id, light);
                                        }
                                    },
                                    Err(e) => println!("Failed to acquire lock for update: {}", e),
                                }
                            },
                            Ok(ClientMessage::AddNode) => {
                                match db_clone.lock() {
                                    Ok(mut lights) => {
                                        let new_id = lights.keys().max().unwrap_or(&0) + 1;
                                        let new_light = TrafficLight {
                                            id: new_id,
                                            intersection_id: 1, // Default to intersection 1
                                            address: new_id,
                                            name: format!("Node {}", new_id),
                                            kind: LightKind::Vehicle,
                                            state: TrafficState::Red,
                                            timer: 10,
                                            red_duration: 10,
                                            yellow_duration: 3,
                                            green_duration: 10,
                                        };
                                        lights.insert(new_id, new_light.clone());
                                        println!("Added new node: {}", new_id);
                                    },
                                    Err(e) => println!("Failed to acquire lock for add node: {}", e),
                                }
                            },
                            Ok(ClientMessage::RemoveNode(id)) => {
                                match db_clone.lock() {
                                    Ok(mut lights) => {
                                        lights.remove(&id);
                                        println!("Removed node: {}", id);
                                    },
                                    Err(e) => println!("Failed to acquire lock for remove node: {}", e),
                                }
                            },
                            Err(e) => {
                                println!("Failed to deserialize message: {}. Error: {}", text, e);
                            }
                        }
                    }
                }
                Err(e) => {
                    eprintln!("Error receiving message: {}", e);
                    break;
                }
            }
        }
    });

    // Send updates to the client
    while let Ok(updates) = rx.recv().await {
        let json = serde_json::to_string(&updates).unwrap();
        if let Err(e) = client_ws_sender.send(warp::ws::Message::text(json)).await {
            eprintln!("Error sending message to client: {}", e);
            break;
        }
    }
}
