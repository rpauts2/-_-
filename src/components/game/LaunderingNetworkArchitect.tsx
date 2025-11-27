
"use client";
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useGame } from '@/contexts/GameContext';
import { Button } from '../ui/button';
import { DialogTitle } from '../ui/dialog';

// --- ИЗОБРАЖЕНИЯ ИЗ ПАПКИ /public ---
// Файлы должны лежать в /public/img/schemes/
const IMAGE_PATHS: Record<string, string> = {
    CAR_WASH: "/img/schemes/car_wash.png",
    ART_GALLERY: "/img/schemes/art_gallery.png",
    VENDING_NET: "/img/schemes/vending_net.png",
    CHARITY: "/img/schemes/charity.png",
    STARTUP: "/img/schemes/startup.png",
    CLIENT_IN: "/img/schemes/client_in.png",
    CLIENT_OUT: "/img/schemes/client_out.png",
};


const GRID_SIZE = 5;
const LAUNDERING_CUT = 0.25;
const SVG_WIDTH = 750;
const SVG_HEIGHT = 750;
const NODE_SIZE = 90;

// Расчет координат узлов для SVG (фиксированные точки на доске)
const getCoords = (id: number) => {
    const row = Math.floor(id / GRID_SIZE);
    const col = id % GRID_SIZE;
    const x = 70 + col * ((SVG_WIDTH - 140) / (GRID_SIZE - 1));
    const y = 70 + row * ((SVG_HEIGHT - 140) / (GRID_SIZE - 1));
    return { x, y };
};

// --- КОНФИГУРАЦИЯ УЗЛОВ (КОМПАНИЙ) ---
const IMAGE_NODES = ['CAR_WASH', 'ART_GALLERY', 'VENDING_NET', 'CHARITY', 'STARTUP', 'CLIENT_IN', 'CLIENT_OUT'];
const SINGLE_CONNECTION_NODES = ['CLIENT_IN', 'CLIENT_OUT', 'PLAYER_OUT'];

const NODE_TYPES: Record<string, { name: string; complexity: number; risk: number; bgColor?: string; textColor?: string }> = {
    BLANK: { name: "Пусто", complexity: 0, risk: 0 },
    CAR_WASH: { name: "Автомойка", complexity: 15, risk: 5 },
    ART_GALLERY: { name: "Галерея", complexity: 30, risk: 10 },
    VENDING_NET: { name: "Сеть Вендинга", complexity: 50, risk: 15 },
    CHARITY: { name: "Благотв. Фонд", complexity: 35, risk: 10 },
    STARTUP: { name: "Тех. Стартап", complexity: 60, risk: 20 },

    // Специальные узлы
    CLIENT_IN: { name: "КЛИЕНТ (ВХОД)", complexity: 0, risk: 0 },
    PLAYER_OUT: { name: "НАШ ПРОФИТ", complexity: 0, risk: 0, bgColor: "bg-yellow-400", textColor: "text-gray-900" },
    CLIENT_OUT: { name: "КЛИЕНТ (ВЫХОД)", complexity: 0, risk: 0 },
};

// Инициализация сетки с ПРЕДВАРИТЕЛЬНО РАЗМЕЩЕННЫМИ узлами
const createInitialGrid = () => {
    const grid = Array(GRID_SIZE * GRID_SIZE).fill(null).map((_, index) => ({
        id: index,
        type: 'BLANK',
        connections: [] as number[],
        visited: false,
    }));

    // Фиксированное размещение узлов на доске (УЛИКИ/ДОСЬЕ)
    grid[0].type = 'CLIENT_IN';
    grid[4].type = 'CAR_WASH';
    grid[6].type = 'ART_GALLERY';
    grid[9].type = 'VENDING_NET';
    grid[12].type = 'CHARITY';
    grid[16].type = 'STARTUP';
    grid[22].type = 'CLIENT_OUT';
    grid[24].type = 'PLAYER_OUT';
    return grid;
};

// --- КОМПОНЕНТ УЗЛА (PHOTO/DOSSIER) ---
const NodeComponent = React.memo(({ node, phase, isCurrent, isConnectedBuffer, onNodeClick, isPlayableMove, imageUrls, goalsReached }: any) => {
    const type = NODE_TYPES[node.type];
    const { x, y } = getCoords(node.id);

    // Добавляем состояние для симуляции загрузки
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Симулируем загрузку в течение 2.5 секунд для всех не-пустых узлов
        if (node.type !== 'BLANK') {
            const timer = setTimeout(() => {
                setIsLoading(false);
            }, 2500); // 2.5 секунды задержки

            return () => clearTimeout(timer);
        } else {
            setIsLoading(false);
        }
    }, [node.type]);

    if (type.name === "Пусто") return null;

    const isImageNode = IMAGE_NODES.includes(node.type);
    const imageUrl = imageUrls[node.type];

    let baseClasses = `shadow-xl flex flex-col items-center justify-center transition-all duration-300 transform border-2 border-gray-900 p-0 overflow-hidden`;
    const rotation = node.id % 5 - 2;
    let animationClasses = '';

    if (isCurrent) {
        animationClasses = 'ring-4 ring-yellow-400 ring-offset-4 ring-offset-gray-900 animate-pulse z-10 scale-110 shadow-lg shadow-yellow-500/50';
    } else if (isConnectedBuffer) {
        animationClasses = 'ring-4 ring-cyan-400 z-10';
    } else if (node.visited && phase === 'EXECUTE') {
        animationClasses = 'opacity-70 border-dashed border-gray-500';
    }
    
    if (goalsReached && (node.id === 22 || node.id === 24)) {
        animationClasses += ' ring-4 ring-green-500';
    }


    const isClickable = phase === 'BUILD';
    const hoverClasses = isClickable || isPlayableMove ? 'hover:scale-105 cursor-pointer hover:shadow-cyan-500/50' : 'cursor-default';

    return (
        <div
            style={{
                left: x - NODE_SIZE / 2,
                top: y - NODE_SIZE / 2,
                width: NODE_SIZE,
                height: NODE_SIZE,
                transform: `rotate(${rotation}deg)`,
            }}
            className={`absolute ${baseClasses} ${animationClasses} ${hoverClasses} ${isImageNode ? 'bg-gray-200' : type.bgColor}`}
            onClick={() => onNodeClick(node.id)}
        >
            {/* Имитация кнопки/булавки */}
            <div className="absolute top-[-5px] right-[-5px] w-3 h-3 rounded-full bg-red-700 shadow-md border-gray-900 z-20"></div>

            {isLoading ? (
                // --- ЭФФЕКТ ЗАГРУЗКИ ДОСЬЕ ---
                <div className="w-full h-full bg-gray-900 flex flex-col items-center justify-center p-1 text-center text-xs text-red-500 animate-pulse">
                    <div className="text-4xl">⏳</div>
                    <div className="font-bold uppercase leading-tight mt-1">
                        Загрузка Досье...
                    </div>
                </div>
                // --- КОНЕЦ ЭФФЕКТА ЗАГРУЗКИ ---
            ) : (
                <>
                    {isImageNode ? (
                        // Узлы-Улики (Фото)
                        <div className="w-full h-full relative p-0.5">
                            {imageUrl ? (
                                <>
                                    <img
                                        src={imageUrl}
                                        alt={type.name}
                                        className="w-full h-full object-cover"
                                    />
                                    {/* Ярлык снизу (имитация подписи) */}
                                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-gray-300 text-center text-[8px] font-bold uppercase leading-none py-[2px] z-10">
                                        {type.name}
                                    </div>
                                </>
                            ) : (
                                // Заглушка, если Base64 отсутствует
                                <div className="w-full h-full bg-gray-900 flex flex-col items-center justify-center p-2 text-center text-xs text-yellow-500">
                                    ФОТО НЕ НАЙДЕНО
                                </div>
                            )}
                        </div>
                    ) : (
                        // Специальные Маркеры (ПРОФИТ)
                        <div className={`text-center font-bold text-lg p-2 w-full h-full flex flex-col items-center justify-center ${type.textColor}`}>
                            <span className="text-3xl">
                                {node.type === 'PLAYER_OUT' ? '⭐' : ''}
                            </span>
                            <span className="text-xs font-bold leading-tight mt-1">{type.name}</span>
                        </div>
                    )}
                </>
            )}
        </div>
    );
});
NodeComponent.displayName = 'NodeComponent';


// --- ОСНОВНОЙ КОМПОНЕНТ ИГРЫ ---
const LaunderingNetworkArchitect = ({ onGameEnd, playerState }: { onGameEnd: (result: any) => void, playerState: any }) => {
    const [gameState, setGameState] = useState(() => ({
        ...playerState,
        grid: createInitialGrid(),
        phase: 'BUILD',
        currentNodeId: 0,
        currentPath: [0],
        totalComplexity: 0,
        totalRisk: 0,
        movesLeft: 10,
        planningPoints: 7, // Установлено 7 нитей
        message: "Фаза 1: Планирование. Проведите 7 Красных Нитей между компаниями (1 нить = 1 BP).",
        isGameOver: false,
        playerTookCut: false,
        clientReceivedMoney: false,
    }));
    const [connectionBuffer, setConnectionBuffer] = useState<number | null>(null);
    
    const imageUrls = IMAGE_PATHS;

    const { grid, phase, currentNodeId, totalComplexity, totalRisk, movesLeft, message, isGameOver, intellect, planningPoints, moneyToLaunder, playerTookCut, clientReceivedMoney } = gameState;
    
    const CLIENT_IN_ID = 0;
    const PLAYER_OUT_ID = 24;
    const CLIENT_OUT_ID = 22;
    const EXIT_NODES = [PLAYER_OUT_ID, CLIENT_OUT_ID];
    
     // Финал игры
    const endGame = useCallback((complexity: number, risk: number, finalMovesLeft: number, allGoalsReached: boolean) => {
        let finalMessage = '';
        let profitPercentage = 0; 
        
        if (!allGoalsReached) {
             risk += 50; 
             finalMessage = "Транзакция не была завершена вовремя или не все цели были достигнуты. Клиент в ярости, и большая часть денег ушла на устранение следов. Вы ничего не получили.";
             profitPercentage = 0;
        } else {
            const performanceScore = complexity - (risk * 2);

            if (performanceScore > 150) {
                profitPercentage = 2 + Math.random(); // 200% - 300%
                finalMessage = "Триумф! Ваша схема оказалась настолько гениальной и безопасной, что клиент, впечатленный до глубины души, решил провести через нее дополнительные средства и выплатил вам тройной гонорар. Вы — легенда в этих кругах.";
            } else if (performanceScore > 80) {
                profitPercentage = 1 + Math.random(); // 100% - 200%
                finalMessage = "Отличная работа! Ваша сеть впечатлила клиента своей сложностью. В качестве бонуса за профессионализм вам перевели двойную ставку.";
            } else if (performanceScore > 30) {
                profitPercentage = 0.5 + Math.random() * 0.5; // 50% - 100%
                finalMessage = "Стандартная работа, стандартная оплата. Деньги отмыты, следы заметены достаточно хорошо, чтобы никто не задавал лишних вопросов. Вы получили свою оговоренную долю.";
            } else {
                profitPercentage = 0.1 + Math.random() * 0.4; // 10% - 50%
                finalMessage = "Сеть оказалась слишком примитивной. Клиент недоволен высоким риском и урезал вашу долю, чтобы покрыть расходы на 'безопасность'. Вы получили лишь крохи.";
            }
        }
        
        const playerFinalCut = moneyToLaunder * profitPercentage;

        onGameEnd({
            success: allGoalsReached,
            finalMessage: finalMessage,
            playerCut: playerFinalCut,
            riskDelta: risk / 2, // Risk increase for main game
            complexity,
            risk
        });

        setGameState(prev => ({
            ...prev,
            isGameOver: true,
            message: `Операция завершена. Ваша доля: ${(profitPercentage * 100).toFixed(0)}%`,
        }));
    }, [moneyToLaunder, onGameEnd]);


    // Выполнение транзакции (ход)
    const handleTransactionMove = useCallback((nextId: number) => {
        if (phase !== 'EXECUTE' || isGameOver) return;

        const currentNode = grid[currentNodeId];
        const nextNode = grid[nextId];
        if (!currentNode.connections.includes(nextId)) return;

        const nextNodeType = NODE_TYPES[nextNode.type];

        let newComplexity = totalComplexity + nextNodeType.complexity;
        let newRisk = totalRisk + nextNodeType.risk;
        let logMessage = '';

        const riskMitigation = Math.floor(intellect / 10);
        newRisk = Math.max(0, newRisk - riskMitigation);

        if (nextNode.visited && nextNode.type !== 'CLIENT_IN' && !EXIT_NODES.includes(nextId)) {
            newRisk += 15;
            logMessage = `[ВНИМАНИЕ] Повторное использование ${nextNodeType.name} увеличило Риск на 15%.`;
        } else {
            logMessage = `Транзакция через ${nextNodeType.name}. Сложность +${nextNodeType.complexity}, Риск +${nextNodeType.risk}.`;
        }

        const newGrid = [...grid];
        newGrid[nextId] = { ...newGrid[nextId], visited: true };
        const newMovesLeft = movesLeft - 1;
        let newPlayerTookCut = playerTookCut;
        let newClientReceivedMoney = clientReceivedMoney;

        if (nextId === PLAYER_OUT_ID) {
            newPlayerTookCut = true;
            logMessage += " Вы забрали свою долю.";
        }
        if (nextId === CLIENT_OUT_ID) {
            newClientReceivedMoney = true;
            logMessage += " Деньги клиента доставлены.";
        }

        const allGoalsReached = newPlayerTookCut && newClientReceivedMoney;

        setGameState(prev => ({
            ...prev,
            grid: newGrid,
            currentNodeId: nextId,
            currentPath: [...prev.currentPath, nextId],
            totalComplexity: newComplexity,
            totalRisk: newRisk,
            movesLeft: newMovesLeft,
            message: logMessage,
            playerTookCut: newPlayerTookCut,
            clientReceivedMoney: newClientReceivedMoney,
        }));

        if (allGoalsReached || newMovesLeft === 0) {
            endGame(newComplexity, newRisk, newMovesLeft, allGoalsReached);
        }
    }, [phase, isGameOver, grid, currentNodeId, totalComplexity, totalRisk, movesLeft, intellect, endGame, playerTookCut, clientReceivedMoney, EXIT_NODES]);
    
    // Добавление соединения (Красная нить)
    const toggleConnection = useCallback((id1: number, id2: number) => {
        if (id1 === id2 || NODE_TYPES[grid[id1].type].name === "Пусто" || NODE_TYPES[grid[id2].type].name === "Пусто") return;

        const newGrid = [...grid];
        const isConnected = newGrid[id1].connections.includes(id2);

        if (isConnected) {
            newGrid[id1].connections = newGrid[id1].connections.filter(id => id !== id2);
            newGrid[id2].connections = newGrid[id2].connections.filter(id => id !== id1);
            setGameState(prev => ({
                ...prev,
                grid: newGrid,
                planningPoints: prev.planningPoints + 1,
                message: `Нить удалена. Получен 1 BP.`
            }));
        } else {
             // --- НОВАЯ УМНАЯ ЛОГИКА ОГРАНИЧЕНИЙ ---
            if (planningPoints <= 2) {
                const unconnectedExits = EXIT_NODES.filter(exitId => grid[exitId].connections.length === 0);
                
                if (unconnectedExits.length > 0) {
                    const isConnectingToUnconnectedExit = unconnectedExits.includes(id1) || unconnectedExits.includes(id2);
                    if (!isConnectingToUnconnectedExit) {
                        setGameState(prev => ({ ...prev, message: "Осталось мало нитей! Теперь можно подключаться только к СВОБОДНЫМ узлам 'НАШ ПРОФИТ' или 'КЛИЕНТ (ВЫХОД)'." }));
                        return;
                    }
                } 
            }

            // Проверка на лимит соединений для спец. узлов
            const node1Type = newGrid[id1].type;
            const node2Type = newGrid[id2].type;
            if (SINGLE_CONNECTION_NODES.includes(node1Type) && newGrid[id1].connections.length >= 1) {
                setGameState(prev => ({ ...prev, message: `Узел "${NODE_TYPES[node1Type].name}" может иметь только одно соединение!` }));
                return;
            }
            if (SINGLE_CONNECTION_NODES.includes(node2Type) && newGrid[id2].connections.length >= 1) {
                setGameState(prev => ({ ...prev, message: `Узел "${NODE_TYPES[node2Type].name}" может иметь только одно соединение!` }));
                return;
            }


            if (planningPoints <= 0) {
                setGameState(prev => ({ ...prev, message: "Нет BP для прокладки нити! Удалите нить, чтобы освободить BP." }));
                return;
            }
            newGrid[id1].connections.push(id2);
            newGrid[id2].connections.push(id1);
            setGameState(prev => ({
                ...prev,
                grid: newGrid,
                planningPoints: prev.planningPoints - 1,
                message: `Красная нить установлена. Сеть стала запутаннее. Потерян 1 BP.`
            }));
        }
    }, [grid, planningPoints, EXIT_NODES]);

    // Обработка клика по узлу в Фазе Строительства (только соединение)
    const handleNodeClickForBuild = useCallback((id: number) => {
        if (phase !== 'BUILD') return;

        if (NODE_TYPES[grid[id].type].name === "Пусто") return;

        if (connectionBuffer === null) {
            setConnectionBuffer(id);
            setGameState(prev => ({
                ...prev,
                message: `Выбран ${NODE_TYPES[grid[id].type].name}. Выберите второй узел для Нити.`
            }));
        } else if (connectionBuffer === id) {
            setConnectionBuffer(null);
            setGameState(prev => ({
                ...prev,
                message: "Выбор сброшен. Выберите первый узел для линии."
            }));
        } else {
            toggleConnection(connectionBuffer, id);
            setConnectionBuffer(null);
        }
    }, [phase, connectionBuffer, grid, toggleConnection]);

    // Сброс и переход к выполнению
    const startExecution = () => {
        if (grid[CLIENT_IN_ID].connections.length === 0) {
            setGameState(prev => ({ ...prev, message: "Входной узел должен быть соединен красной нитью для начала!" }));
            return;
        }
        const hasExitConnection = EXIT_NODES.some(id => grid[id].connections.length > 0);
        if (!hasExitConnection) {
            setGameState(prev => ({ ...prev, message: "Хотя бы один из узлов вывода должен быть соединен с сетью!" }));
            return;
        }

        setGameState(prev => ({
            ...prev,
            phase: 'EXECUTE',
            message: `Фаза 2: Проведение. Проведите деньги от ВХОДА. Ходов осталось: ${prev.movesLeft}.`,
        }));
    };

    // Отрисовка линий (SVG)
    const renderConnections = () => {
        const lines: JSX.Element[] = [];
        const flowPath: JSX.Element[] = [];
        // 1. Рисование всех статических линий (Красная нить)
        for (let i = 0; i < grid.length; i++) {
            const coord1 = getCoords(i);

            grid[i].connections.forEach(j => {
                if (j > i) {
                    const coord2 = getCoords(j);
                    lines.push(
                        <line
                            key={`${i}-${j}`}
                            x1={coord1.x}
                            y1={coord1.y}
                            x2={coord2.x}
                            y2={coord2.y}
                            stroke="#ef4444"
                            strokeWidth="3"
                            strokeLinecap="round"
                            className='opacity-90 shadow-red-700'
                        />
                    );
                }
            });
        }

        // 2. Рисование анимированного пути (FLOW)
        if (phase === 'EXECUTE') {
            for (let i = 0; i < gameState.currentPath.length - 1; i++) {
                const id1 = gameState.currentPath[i];
                const id2 = gameState.currentPath[i + 1];
                const coord1 = getCoords(id1);
                const coord2 = getCoords(id2);

                flowPath.push(
                    <line
                        key={`flow-${i}`}
                        x1={coord1.x}
                        y1={coord1.y}
                        x2={coord2.x}
                        y2={coord2.y}
                        stroke="#facc15"
                        strokeWidth="4"
                        strokeDasharray="10 5"
                        strokeLinecap="round"
                        className="flow-line-analog"
                    />
                );
            }
        }
        return (
            <svg
                width={SVG_WIDTH}
                height={SVG_HEIGHT}
                className="absolute inset-0 z-0 pointer-events-none"
            >
                {lines}
                {flowPath}
            </svg>
        );
    };

    const resetGame = () => {
        setGameState({
            ...playerState,
            grid: createInitialGrid(),
            phase: 'BUILD',
            currentNodeId: 0,
            currentPath: [0],
            totalComplexity: 0,
            totalRisk: 0,
            movesLeft: 10,
            planningPoints: 7,
            message: "Фаза 1: Планирование. Проведите 7 Красных Нитей между компаниями (1 нить = 1 BP).",
            isGameOver: false,
            playerTookCut: false,
            clientReceivedMoney: false,
        });
        onGameEnd({ success: false, finalStatus: "Сброс игры.", playerCut: 0, riskDelta: 0, complexity: 0, risk: 0 });
    }

    return (
        <div className="p-4 bg-gray-900 w-full h-full font-mono">
            <style jsx>{`
                @keyframes dash-analog {
                    to {
                        stroke-dashoffset: 0;
                    }
                }
                .flow-line-analog {
                    stroke-dasharray: 20 10;
                    stroke-dashoffset: 30;
                    animation: dash-analog 1s linear infinite;
                }
                .game-board {
                    /* Имитация старой пробковой доски */
                    background-color: #4b443c;
                    background-image: radial-gradient(#6e6355 1px, transparent 0);
                    background-size: 20px 20px;
                    border: 8px solid #2d2a26;
                    box-shadow: 0 0 25px rgba(0, 0, 0, 0.8);
                    max-width: ${SVG_WIDTH}px;
                    width: 100%;
                }
            `}</style>
            
            <DialogTitle className="sr-only">Мини-игра Архитектор Сети Отмывания</DialogTitle>

            {/* Сообщение о статусе (Выделено) */}
            <div className={`p-3 rounded-lg text-center font-bold mb-6 ${isGameOver ? 'bg-red-900 text-red-200 border-2 border-red-500' : 'bg-gray-700 text-white'}`}>
                {message}
            </div>

            {/* КОНТРОЛЫ */}
            <div className="flex flex-col lg:flex-row justify-between gap-6 mb-6">
                
                {/* ФАЗА СТРОИТЕЛЬСТВА (УПРАВЛЕНИЕ) */}
                {phase === 'BUILD' && (
                    <div className="flex-1 p-4 bg-gray-800 rounded-xl shadow-inner border border-gray-600 flex items-center justify-center">
                        <h3 className="text-3xl font-bold text-gray-200">
                            📍 Нитей Осталось: <span className="text-red-500 text-5xl">{planningPoints}</span>
                        </h3>
                    </div>
                )}

                {/* КНОПКА ФАЗЫ */}
                <div className='lg:w-1/4'>
                    {phase === 'BUILD' ? (
                        <button
                            onClick={startExecution}
                            className="w-full h-full py-4 bg-green-600 hover:bg-green-700 rounded-xl font-black text-white text-xl uppercase shadow-xl disabled:opacity-50 border-4 border-green-500"
                            disabled={isGameOver || planningPoints === 7}
                        >
                            <span className="block mb-1">Начать</span>
                            ПРОВЕДЕНИЕ (Фаза 2)
                        </button>
                    ) : (
                        <div className="w-full h-full py-4 bg-gray-900 rounded-xl font-black text-white text-center text-xl uppercase shadow-lg border-2 border-red-500">
                            <span className='block text-red-400 text-3xl'>{movesLeft}</span>
                            <span className='block text-sm'>Ходов осталось</span>
                        </div>
                    )}
                </div>
            </div>

            {/* СЕТЬ (КАРТА/ДОСКА) */}
            <div
                className="relative mx-auto game-board rounded-xl shadow-inner"
                style={{ width: SVG_WIDTH, height: SVG_HEIGHT }}
            >
                {/* SVG слой для линий (Красные нити) */}
                {renderConnections()}

                {/* Слой для узлов (Документы) */}
                {grid.map(node => (
                    <NodeComponent
                        key={node.id}
                        node={node}
                        phase={phase}
                        isCurrent={currentNodeId === node.id}
                        isConnectedBuffer={connectionBuffer === node.id}
                        onNodeClick={phase === 'BUILD' ? handleNodeClickForBuild : handleTransactionMove}
                        isPlayableMove={phase === 'EXECUTE' && grid[currentNodeId]?.connections.includes(node.id) && !isGameOver}
                        imageUrls={imageUrls}
                        goalsReached={playerTookCut && clientReceivedMoney}
                    />
                ))}
            </div>

            {/* КОНЕЦ ИГРЫ / СБРОС */}
            {isGameOver && (
                <button
                    className="mt-6 w-full py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-bold shadow-xl text-xl uppercase text-white border-2 border-red-500"
                    onClick={resetGame}
                >
                    СБРОСИТЬ И НАЧАТЬ НОВЫЙ ПЛАН
                </button>
            )}
        </div>
    );
};
export default LaunderingNetworkArchitect;
