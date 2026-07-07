import React, { useState, useEffect, useRef } from 'react';
import { Play, SkipForward, Pause } from 'lucide-react';

// Priority Queue implementation for A*
class PriorityQueue {
    constructor() {
      this.elements = [];
    }
    
    enqueue(element, priority) {
      this.elements.push({ element, priority });
      this.elements.sort((a, b) => a.priority - b.priority);
    }
    
    dequeue() {
      return this.elements.shift().element;
    }
    
    isEmpty() {
      return this.elements.length === 0;
    }
  }
  
  const TreasureHuntGame = () => {
    const gridSizeOptions = [
      { label: '8x8', value: 8 },
      { label: '10x10', value: 10 },
      { label: '12x12', value: 12 },
      { label: '14x14', value: 14 },
      { label: '15x15', value: 15 },
      { label: '16x16', value: 16 }
    ];
    
    // States
    const [gridSize, setGridSize] = useState(12);
    const [grid, setGrid] = useState([]);
    const [pathfindingHistory, setPathfindingHistory] = useState([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [activeAlgorithm, setActiveAlgorithm] = useState('dfs');
    const [speed, setSpeed] = useState(100);
    const [gameState, setGameState] = useState('notStarted');
    const [timer, setTimer] = useState(0);
    const [pathTaken, setPathTaken] = useState([]);
  
    // Initialize grid
    useEffect(() => {
      resetGrid();
    }, [gridSize]);
  
    const resetGrid = () => {
        const newGrid = Array(gridSize).fill().map(() => Array(gridSize).fill('empty'));
        
        const startRow = Math.floor(Math.random() * gridSize);
        const startCol = Math.floor(Math.random() * gridSize);
        newGrid[startRow][startCol] = 'start';
        
        let endRow, endCol;
        do {
          endRow = Math.floor(Math.random() * gridSize);
          endCol = Math.floor(Math.random() * gridSize);
        } while (endRow === startRow && endCol === startCol);
        newGrid[endRow][endCol] = 'treasure';
        
        const numObstacles = Math.floor((gridSize * gridSize) * 0.2);
        for (let i = 0; i < numObstacles; i++) {
          let obstacleRow, obstacleCol;
          do {
            obstacleRow = Math.floor(Math.random() * gridSize);
            obstacleCol = Math.floor(Math.random() * gridSize);
          } while (
            (obstacleRow === startRow && obstacleCol === startCol) ||
            (obstacleRow === endRow && obstacleCol === endCol) ||
            newGrid[obstacleRow][obstacleCol] === 'wall'
          );
          newGrid[obstacleRow][obstacleCol] = 'wall';
        }
        
        setGrid(newGrid);
        setPathfindingHistory([]);
        setCurrentStep(0);
        setGameState('notStarted');
        setPathTaken([]);
        setTimer(0);
        setIsRunning(false);
      };

  // BFS Algorithm
  const bfs = (initialGrid, startPos, treasurePos) => {
    const [startRow, startCol] = startPos;
    const [treasureRow, treasureCol] = treasurePos;
    const visited = new Set();
    const queue = [[startRow, startCol, []]];
    const history = [];
    const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    
    while (queue.length > 0) {
      const [currentRow, currentCol, currentPath] = queue.shift();
      const posKey = `${currentRow},${currentCol}`;
      
      if (visited.has(posKey)) continue;
      visited.add(posKey);
      
      const newPath = [...currentPath, [currentRow, currentCol]];
      
      const gridSnapshot = JSON.parse(JSON.stringify(initialGrid));
      
      visited.forEach(key => {
        const [r, c] = key.split(',').map(Number);
        if (gridSnapshot[r][c] !== 'start' && gridSnapshot[r][c] !== 'treasure') {
          gridSnapshot[r][c] = 'visited';
        }
      });
      
      if (gridSnapshot[currentRow][currentCol] !== 'start' && 
          gridSnapshot[currentRow][currentCol] !== 'treasure') {
        gridSnapshot[currentRow][currentCol] = 'current';
      }
      
      newPath.forEach(([pathRow, pathCol]) => {
        if (gridSnapshot[pathRow][pathCol] !== 'start' && 
            gridSnapshot[pathRow][pathCol] !== 'treasure' && 
            gridSnapshot[pathRow][pathCol] !== 'current') {
          gridSnapshot[pathRow][pathCol] = 'path';
        }
      });
      
      history.push({ grid: gridSnapshot, path: newPath });
      
      if (currentRow === treasureRow && currentCol === treasureCol) {
        const finalGridSnapshot = JSON.parse(JSON.stringify(initialGrid));
        newPath.forEach(([pathRow, pathCol]) => {
          if (finalGridSnapshot[pathRow][pathCol] !== 'start' && 
              finalGridSnapshot[pathRow][pathCol] !== 'treasure') {
            finalGridSnapshot[pathRow][pathCol] = 'finalPath';
          }
        });
        setPathTaken(newPath.map(([r, c]) => `(${r},${c})`));
        history.push({ grid: finalGridSnapshot, path: newPath, foundTreasure: true });
        return history;
      }
      
      for (const [dx, dy] of directions) {
        const newRow = currentRow + dx;
        const newCol = currentCol + dy;
        
        if (newRow >= 0 && newRow < gridSize && 
            newCol >= 0 && newCol < gridSize && 
            initialGrid[newRow][newCol] !== 'wall' && 
            !visited.has(`${newRow},${newCol}`)) {
          queue.push([newRow, newCol, newPath]);
        }
      }
    }
    return history;
  };

  // DFS Algorithm
  const dfs = (initialGrid, startPos, treasurePos) => {
    const [startRow, startCol] = startPos;
    const [treasureRow, treasureCol] = treasurePos;
    const visited = new Set();
    const stack = [[startRow, startCol, []]];
    const history = [];
    const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    
    while (stack.length > 0) {
      const [currentRow, currentCol, currentPath] = stack.pop();
      const posKey = `${currentRow},${currentCol}`;
      
      if (visited.has(posKey)) continue;
      visited.add(posKey);
      
      const newPath = [...currentPath, [currentRow, currentCol]];
      const gridSnapshot = JSON.parse(JSON.stringify(initialGrid));
      
      visited.forEach(key => {
        const [r, c] = key.split(',').map(Number);
        if (gridSnapshot[r][c] !== 'start' && gridSnapshot[r][c] !== 'treasure') {
          gridSnapshot[r][c] = 'visited';
        }
      });
      
      if (gridSnapshot[currentRow][currentCol] !== 'start' && 
          gridSnapshot[currentRow][currentCol] !== 'treasure') {
        gridSnapshot[currentRow][currentCol] = 'current';
      }
      
      newPath.forEach(([pathRow, pathCol]) => {
        if (gridSnapshot[pathRow][pathCol] !== 'start' && 
            gridSnapshot[pathRow][pathCol] !== 'treasure' && 
            gridSnapshot[pathRow][pathCol] !== 'current') {
          gridSnapshot[pathRow][pathCol] = 'path';
        }
      });
      
      history.push({ grid: gridSnapshot, path: newPath });
      
      if (currentRow === treasureRow && currentCol === treasureCol) {
        const finalGridSnapshot = JSON.parse(JSON.stringify(initialGrid));
        newPath.forEach(([pathRow, pathCol]) => {
          if (finalGridSnapshot[pathRow][pathCol] !== 'start' && 
              finalGridSnapshot[pathRow][pathCol] !== 'treasure') {
            finalGridSnapshot[pathRow][pathCol] = 'finalPath';
          }
        });
        setPathTaken(newPath.map(([r, c]) => `(${r},${c})`));
        history.push({ grid: finalGridSnapshot, path: newPath, foundTreasure: true });
        return history;
      }
      
      const shuffledDirections = [...directions].sort(() => Math.random() - 0.5);
      
      for (const [dx, dy] of shuffledDirections) {
        const newRow = currentRow + dx;
        const newCol = currentCol + dy;
        
        if (newRow >= 0 && newRow < gridSize && 
            newCol >= 0 && newCol < gridSize && 
            initialGrid[newRow][newCol] !== 'wall' && 
            !visited.has(`${newRow},${newCol}`)) {
          stack.push([newRow, newCol, newPath]);
        }
      }
    }
    return history;
  };

  // A* Algorithm
  const astar = (initialGrid, startPos, treasurePos) => {
    const [startRow, startCol] = startPos;
    const [treasureRow, treasureCol] = treasurePos;
    
    const heuristic = (r, c) => {
      return Math.sqrt(Math.pow(r - treasureRow, 2) + Math.pow(c - treasureCol, 2));
    };
    
    const openSet = new PriorityQueue();
    openSet.enqueue([startRow, startCol, []], 0);
    
    const gScore = {};
    const fScore = {};
    const visited = new Set();
    const history = [];
    
    gScore[`${startRow},${startCol}`] = 0;
    fScore[`${startRow},${startCol}`] = heuristic(startRow, startCol);
    
    const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    
    while (!openSet.isEmpty()) {
      const [currentRow, currentCol, currentPath] = openSet.dequeue();
      const posKey = `${currentRow},${currentCol}`;
      
      if (visited.has(posKey)) continue;
      visited.add(posKey);
      
      const newPath = [...currentPath, [currentRow, currentCol]];
      const gridSnapshot = JSON.parse(JSON.stringify(initialGrid));
      
      visited.forEach(key => {
        const [r, c] = key.split(',').map(Number);
        if (gridSnapshot[r][c] !== 'start' && gridSnapshot[r][c] !== 'treasure') {
          gridSnapshot[r][c] = 'visited';
        }
      });
      
      if (gridSnapshot[currentRow][currentCol] !== 'start' && 
          gridSnapshot[currentRow][currentCol] !== 'treasure') {
        gridSnapshot[currentRow][currentCol] = 'current';
      }
      
      newPath.forEach(([pathRow, pathCol]) => {
        if (gridSnapshot[pathRow][pathCol] !== 'start' && 
            gridSnapshot[pathRow][pathCol] !== 'treasure' && 
            gridSnapshot[pathRow][pathCol] !== 'current') {
          gridSnapshot[pathRow][pathCol] = 'path';
        }
      });
      
      history.push({ grid: gridSnapshot, path: newPath });
      
      if (currentRow === treasureRow && currentCol === treasureCol) {
        const finalGridSnapshot = JSON.parse(JSON.stringify(initialGrid));
        newPath.forEach(([pathRow, pathCol]) => {
          if (finalGridSnapshot[pathRow][pathCol] !== 'start' && 
              finalGridSnapshot[pathRow][pathCol] !== 'treasure') {
            finalGridSnapshot[pathRow][pathCol] = 'finalPath';
          }
        });
        setPathTaken(newPath.map(([r, c]) => `(${r},${c})`));
        history.push({ grid: finalGridSnapshot, path: newPath, foundTreasure: true });
        return history;
      }
      
      for (const [dx, dy] of directions) {
        const newRow = currentRow + dx;
        const newCol = currentCol + dy;
        const newPosKey = `${newRow},${newCol}`;
        
        if (newRow >= 0 && newRow < gridSize && 
            newCol >= 0 && newCol < gridSize && 
            initialGrid[newRow][newCol] !== 'wall' && 
            !visited.has(newPosKey)) {
          const tentativeGScore = gScore[posKey] + 1;
          
          if (!gScore[newPosKey] || tentativeGScore < gScore[newPosKey]) {
            gScore[newPosKey] = tentativeGScore;
            fScore[newPosKey] = tentativeGScore + heuristic(newRow, newCol);
            openSet.enqueue([newRow, newCol, newPath], fScore[newPosKey]);
          }
        }
      }
    }
    return history;
  };

  const handleNextStep = () => {
    if (currentStep < pathfindingHistory.length - 1) {
      setCurrentStep(prev => prev + 1);
      
      // Set to complete if this is the last step
      if (currentStep === pathfindingHistory.length - 2) {
        setGameState('complete');
      }
    }
  };


  const renderAnalytics = () => {
    return (
      <div className="mt-4 bg-gray-100 p-4 rounded-lg shadow-inner">
        <h3 className="font-medium text-lg mb-2">Analytics</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm font-medium">Time Elapsed:</p>
            <p className="text-xl">{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</p>
          </div>
          <div>
            <p className="text-sm font-medium">Cells Explored:</p>
            <p className="text-xl">{pathfindingHistory.length > 0 ? new Set(pathfindingHistory.flatMap(h => h.path.map(p => `${p[0]},${p[1]}`))).size : 0}</p>
          </div>
          <div>
            <p className="text-sm font-medium">Current Path Length:</p>
            <p className="text-xl">{pathfindingHistory[currentStep]?.path.length || 0}</p>
          </div>
          <div>
            <p className="text-sm font-medium">Algorithm:</p>
            <p className="text-xl">{activeAlgorithm.toUpperCase()}</p>
          </div>
          <div>
            <p className="text-sm font-medium">Grid Size:</p>
            <p className="text-xl">{gridSize}x{gridSize}</p>
          </div>
          <div>
            <p className="text-sm font-medium">Current Step:</p>
            <p className="text-xl">{currentStep} / {pathfindingHistory.length > 0 ? pathfindingHistory.length - 1 : 0}</p>
          </div>
        </div>
        {pathTaken.length > 0 && (
          <div className="mt-2">
            <p className="text-sm font-medium">Path Taken:</p>
            <div className="text-xs mt-1 overflow-x-auto max-h-24 whitespace-nowrap">{pathTaken.join(' → ')}</div>
          </div>
        )}
        
        {/* Only show "Treasure found" when game is actually complete */}
        {gameState === 'complete' && pathfindingHistory.length > 0 && currentStep > 0 && (
          <div className="mt-4 p-2 bg-green-100 text-green-800 rounded-md">
            <p className="font-semibold">Treasure found! 🎉</p>
            <p className="text-sm">Total steps: {pathfindingHistory.length - 1}</p>
            <p className="text-sm">Path length: {pathTaken.length}</p>
          </div>
        )}
      </div>
    );
  };
  
  // Fixed play/pause functionality
  const togglePlay = () => {
    if (pathfindingHistory.length === 0) {
      startPathfinding();
    } else if (currentStep >= pathfindingHistory.length - 1) {
      // If we're at the end, restart the animation
      resetGrid();  // Reset before starting new pathfinding
      setTimeout(() => startPathfinding(), 0);  // Use setTimeout to ensure state updates
    } else {
      // Otherwise just toggle play/pause
      setIsRunning(!isRunning);
    }
  };
  

  // Fix the timer when reaching end
  useEffect(() => {
    let timeoutId;
    if (isRunning && currentStep < pathfindingHistory.length - 1) {
      timeoutId = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
        
        // Check if this is the last step and update game state
        if (currentStep === pathfindingHistory.length - 2) {
          setGameState('complete');
          setIsRunning(false);
        }
      }, speed);
    } else if (currentStep >= pathfindingHistory.length - 1) {
      setIsRunning(false);
      setGameState('complete');
    }
    return () => clearTimeout(timeoutId);
  }, [isRunning, currentStep, pathfindingHistory, speed]);

  const startPathfinding = () => {
    if (pathfindingHistory.length > 0 && isRunning) {
      return; // Don't start if already running
    }
    
    // Find start and treasure positions
    let startPos = null;
    let treasurePos = null;
    
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        if (grid[i][j] === 'start') startPos = [i, j];
        if (grid[i][j] === 'treasure') treasurePos = [i, j];
      }
    }
    
    // Safety check to ensure positions are found
    if (!startPos || !treasurePos) {
      console.error("Start or treasure position not found!");
      resetGrid();
      return;
    }
    
    // Generate the history based on selected algorithm
    let history;
  switch(activeAlgorithm) {
    case 'bfs':
      history = bfs(grid, startPos, treasurePos);
      break;
    case 'dfs':
      history = dfs(grid, startPos, treasurePos);
      break;
    case 'astar':
      history = astar(grid, startPos, treasurePos);
      break;
    default:
      history = dfs(grid, startPos, treasurePos);
  }
  
  if (history.length === 0) {
    console.error("No path found!");
    return;
  }
    
    // Set the history and start the animation
    setPathfindingHistory(history);
  setCurrentStep(0);
  setIsRunning(true);
  setGameState('running');
  setTimer(0); // Reset timer when starting fresh
};
  
  // Timer effect with proper stopping when complete
  useEffect(() => {
    let timeoutId;
    if (isRunning && currentStep < pathfindingHistory.length - 1) {
      timeoutId = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
        
        // Check if this is the last step and update game state
        if (currentStep === pathfindingHistory.length - 2) {
          setGameState('complete');
          setIsRunning(false);
        }
      }, speed);
    } else if (isRunning && currentStep >= pathfindingHistory.length - 1) {
      // Make sure we stop running when reaching the end
      setIsRunning(false);
      setGameState('complete');
    }
    return () => clearTimeout(timeoutId);
  }, [isRunning, currentStep, pathfindingHistory, speed]);

  // Render cell with responsive sizing
  const renderCell = (cellType, row, col) => {
    let cellClass = "aspect-square border border-gray-300 flex items-center justify-center ";
    
    switch (cellType) {
      case 'empty':
        cellClass += "bg-gray-100";
        break;
      case 'wall':
        cellClass += "bg-gray-800";
        break;
      case 'start':
        cellClass += "bg-blue-500 relative";
        break;
      case 'treasure':
        cellClass += "bg-yellow-400 relative";
        break;
      case 'visited':
        cellClass += "bg-purple-200";
        break;
      case 'current':
        cellClass += "bg-red-500";
        break;
      case 'path':
        cellClass += "bg-blue-300";
        break;
      case 'finalPath':
        cellClass += "bg-green-400";
        break;
      default:
        cellClass += "bg-gray-100";
    }
    
    return (
      <div key={`cell-${row}-${col}`} className={cellClass}>
        {cellType === 'start' && (
          <div className="text-white text-sm">
            🧠
          </div>
        )}
        {cellType === 'treasure' && (
          <div className="text-yellow-800 text-sm">
            💰
          </div>
        )}
      </div>
    );
  };

  // Render grid with proper scaling and overflow handling
  const renderGrid = () => {
    const gridData = pathfindingHistory.length > 0 && currentStep < pathfindingHistory.length
      ? pathfindingHistory[currentStep].grid
      : grid;

    // Calculate cell size based on grid dimensions for proper scaling
    const cellSize = Math.min(600, Math.floor(600 / gridSize));

    return (
      <div className="w-full overflow-auto max-w-[600px] mx-auto">
        <div 
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${gridSize}, ${cellSize}px)`,
            width: `${cellSize * gridSize}px`,
            height: `${cellSize * gridSize}px`
          }}
        >
          {gridData.flat().map((cell, index) => 
            renderCell(cell, Math.floor(index / gridSize), index % gridSize)
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex flex-col items-center justify-center p-4">
      <div className="relative z-10 bg-white bg-opacity-95 rounded-2xl shadow-2xl p-6 md:p-8 max-w-7xl w-full">
        <div className="text-center mb-4 md:mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-blue-800">Treasure Hunt Pathfinding</h1>
          <p className="text-gray-600 mt-2">
            Watch how different algorithms find the treasure! 
            <span className="font-semibold"> {activeAlgorithm.toUpperCase()} Algorithm</span> in action.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
          <div className="flex-1">
            <div className="bg-gray-50 p-2 md:p-4 rounded-lg shadow-inner mb-4 overflow-auto">
              {renderGrid()}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap justify-center gap-3 mb-4">
  <button
    onClick={togglePlay}
    className={`flex items-center px-4 py-2 rounded-full ${
      isRunning ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-green-500 hover:bg-green-600'
    } text-white font-medium transition-colors duration-200`}
  >
    {isRunning ? <Pause className="mr-2" size={16} /> : <Play className="mr-2" size={16} />}
    {isRunning ? 'Pause' : (pathfindingHistory.length === 0 || currentStep >= pathfindingHistory.length - 1) ? 'Start' : 'Resume'}
  </button>

  <button
    onClick={() => resetGrid()}
    className="px-4 py-2 rounded-full bg-red-500 hover:bg-red-600 text-white font-medium transition-colors duration-200"
  >
    Reset
  </button>
</div>

            {/* Settings */}
            <div className="flex flex-wrap justify-center gap-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-gray-700">Algorithm:</span>
                <select
                  value={activeAlgorithm}
                  onChange={(e) => {
                    setActiveAlgorithm(e.target.value);
                    resetGrid();
                  }}
                  className="border border-gray-300 rounded px-2 py-1 bg-white"
                  disabled={gameState === 'running'}
                >
                  <option value="dfs">DFS (Depth-First Search)</option>
                  <option value="bfs">BFS (Breadth-First Search)</option>
                  <option value="astar">A* Search</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-700">Grid Size:</span>
                <select
                  value={gridSize}
                  onChange={(e) => setGridSize(parseInt(e.target.value))}
                  className="border border-gray-300 rounded px-2 py-1 bg-white"
                  disabled={gameState === 'running'}
                >
                  {gridSizeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-700">Speed:</span>
                <input
                  type="range"
                  min="10"
                  max="500"
                  step="10"
                  value={500 - speed}
                  onChange={(e) => setSpeed(500 - parseInt(e.target.value))}
                  className="w-32"
                />
              </div>
            </div>

            {/* Analytics with step counter */}
            <div className="mt-4 bg-gray-100 p-4 rounded-lg shadow-inner">
              <h3 className="font-medium text-lg mb-2">Analytics</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium">Time Elapsed:</p>
                  <p className="text-xl">{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Cells Explored:</p>
                  <p className="text-xl">{pathfindingHistory.length > 0 ? new Set(pathfindingHistory.flatMap(h => h.path.map(p => `${p[0]},${p[1]}`))).size : 0}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Current Path Length:</p>
                  <p className="text-xl">{pathfindingHistory[currentStep]?.path.length || 0}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Algorithm:</p>
                  <p className="text-xl">{activeAlgorithm.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Grid Size:</p>
                  <p className="text-xl">{gridSize}x{gridSize}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Current Step:</p>
                  <p className="text-xl">{currentStep} / {pathfindingHistory.length > 0 ? pathfindingHistory.length - 1 : 0}</p>
                </div>
              </div>
              {pathTaken.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-medium">Path Taken:</p>
                  <div className="text-xs mt-1 overflow-x-auto max-h-24 whitespace-nowrap">{pathTaken.join(' → ')}</div>
                </div>
              )}
              
              {gameState === 'complete' && (
                <div className="mt-4 p-2 bg-green-100 text-green-800 rounded-md">
                  <p className="font-semibold">Treasure found! 🎉</p>
                  <p className="text-sm">Total steps: {pathfindingHistory.length - 1}</p>
                  <p className="text-sm">Path length: {pathTaken.length}</p>
                </div>
              )}
            </div>
          </div>


          

          {/* Algorithm Info Panel - Fixed to prevent overflow */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="bg-blue-50 p-4 rounded-lg shadow-inner h-full overflow-auto">
              <h2 className="text-xl font-semibold text-blue-800 mb-4">Algorithm Info</h2>
              {activeAlgorithm === 'dfs' && (
                <div className="space-y-4">
                  <h3 className="font-medium text-lg">DFS (Depth-First Search)</h3>
                  <p className="text-gray-700 text-sm">
                    Uninformed search that explores as far as possible along each branch before backtracking.
                  </p>
                  <ul className="list-disc list-inside text-gray-700 space-y-2 text-sm">
                    <li>Explores deep paths first</li>
                    <li>Uses a stack data structure</li>
                    <li>Not guaranteed to find shortest path</li>
                    <li>Good for maze exploration</li>
                  </ul>
                </div>
              )}
              {activeAlgorithm === 'bfs' && (
                <div className="space-y-4">
                  <h3 className="font-medium text-lg">BFS (Breadth-First Search)</h3>
                  <p className="text-gray-700 text-sm">
                    Systematically explores the search space level by level.
                  </p>
                  <ul className="list-disc list-inside text-gray-700 space-y-2 text-sm">
                    <li>Explores all neighbors first</li>
                    <li>Uses a queue data structure</li>
                    <li>Guarantees shortest path</li>
                    <li>Optimal for unweighted graphs</li>
                  </ul>
                </div>
              )}
              {activeAlgorithm === 'astar' && (
                <div className="space-y-4">
                  <h3 className="font-medium text-lg">A* Search</h3>
                  <p className="text-gray-700 text-sm">
                    Informed search that uses a heuristic to estimate the distance to the goal.
                  </p>
                  <ul className="list-disc list-inside text-gray-700 space-y-2 text-sm">
                    <li>Uses Euclidean distance heuristic</li>
                    <li>Prioritizes promising paths</li>
                    <li>Guaranteed to find shortest path</li>
                    <li>Balances exploration and goal-seeking</li>
                  </ul>
                </div>
              )}
              
              <div className="mt-6 space-y-2">
                <h3 className="font-medium text-sm">Legend:</h3>
                <div className="grid gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded"></div>
                    <span className="text-sm">Start Position 🧠</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-400 rounded"></div>
                    <span className="text-sm">Treasure 💰</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-800 rounded"></div>
                    <span className="text-sm">Wall/Obstacle</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-purple-200 rounded"></div>
                    <span className="text-sm">Visited Cell</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded"></div>
                    <span className="text-sm">Current Position</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-400 rounded"></div>
                    <span className="text-sm">Final Path</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TreasureHuntGame;