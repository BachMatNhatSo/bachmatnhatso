



import React, { useState } from 'react';
import { useSettings } from '../../hooks/useSettings';
import { WorldCreationState, GameState } from '../../types';
import { useGameEngine } from '../../hooks/useGameEngine';
import CharacterSheet from '../game/CharacterSheet';
import StoryLog from '../game/StoryLog';
import ChoiceBox from '../game/ChoiceBox';
import Button from '../ui/Button';
import TokenCounter from '../game/TokenCounter';
import ExitConfirmationModal from '../game/ExitConfirmationModal';
import * as GameSaveService from '../../services/GameSaveService';
import NpcCodex from '../game/NpcCodex';
import RequestCounter from '../game/RequestCounter';

interface GameScreenProps {
  onBackToMenu: () => void;
  initialData: WorldCreationState | GameState;
  settingsHook: ReturnType<typeof useSettings>;
}

const GameScreen: React.FC<GameScreenProps> = ({ onBackToMenu, initialData, settingsHook }) => {
  const { gameState, isLoading, error, handlePlayerChoice, lastTurnTokenCount, totalTokenCount, triggerSaveToFile } = useGameEngine(initialData, settingsHook);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);

  const latestTurn = gameState?.history[gameState.history.length - 1];
  
  const handleSaveAndExit = () => {
    if (gameState) {
      GameSaveService.saveToLocalStorage(gameState); // Explicitly save latest state
    }
    onBackToMenu();
  };
  
  // Each turn (including initialization) now consists of 2 requests.
  const totalRequests = gameState ? gameState.history.length * 2 : 0;

  return (
    <div className="relative h-screen bg-[#120c18] text-[#e8dff5] flex flex-col p-4 overflow-hidden">
       <div className="absolute inset-0 theme-sensual-bg opacity-70"></div>
       <style>{`
        .theme-sensual-bg {
          background-image: radial-gradient(circle at top right, rgba(127, 59, 155, 0.4), transparent 40%),
                            radial-gradient(circle at bottom left, rgba(224, 37, 133, 0.3), transparent 50%);
        }
        .main-grid {
          grid-template-columns: 25% 1fr 25%;
        }
        .title-glow {
            animation: title-pulse 5s ease-in-out infinite;
        }
        @keyframes title-pulse {
            0%, 100% {
                text-shadow: 
                    0 0 5px rgba(255, 255, 255, 0.7), 
                    0 0 10px rgba(224, 37, 133, 0.8), 
                    0 0 20px rgba(224, 37, 133, 0.6), 
                    0 0 40px rgba(224, 37, 133, 0.4);
            }
            50% {
                text-shadow: 
                    0 0 8px rgba(255, 255, 255, 0.9), 
                    0 0 18px rgba(224, 37, 133, 1), 
                    0 0 30px rgba(224, 37, 133, 0.8), 
                    0 0 55px rgba(224, 37, 133, 0.6);
            }
        }
       `}</style>
      
      <header className="relative w-full flex-shrink-0 mb-4 z-10">
          <div className="max-w-screen-2xl mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white tracking-wider title-glow">Bách Mật Sáng Thế Giả</h1>
            <div className="flex items-center gap-4">
              <TokenCounter lastTurn={lastTurnTokenCount} total={totalTokenCount} />
              <RequestCounter count={totalRequests} />
              <Button onClick={triggerSaveToFile} variant="secondary" className="w-auto !py-2 !px-4 !text-sm">Tải File Lưu</Button>
              <Button onClick={() => setIsExitModalOpen(true)} variant="secondary" className="w-auto !py-2 !px-4 !text-sm">Thoát</Button>
            </div>
          </div>
      </header>

      <main className="relative z-10 flex-grow grid main-grid gap-4 max-w-screen-2xl w-full mx-auto min-h-0">
        {/* Character Sheet */}
        <div className="flex-shrink-0 h-full min-h-0">
            {gameState && <CharacterSheet stats={gameState.playerStats} />}
        </div>

        {/* Story & Choices */}
        <div className="flex flex-col min-h-0">
            {isLoading && !gameState && (
                 <div className="flex-grow flex items-center justify-center bg-[#1d1526]/80 rounded-2xl">
                    <div className="text-center">
                        <p className="text-xl animate-pulse">AI đang kiến tạo thế giới của bạn...</p>
                        <p className="text-sm text-gray-400 mt-2">Vui lòng chờ trong giây lát.</p>
                    </div>
                </div>
            )}
            {error && (
                <div className="flex-grow flex items-center justify-center bg-red-900/50 rounded-2xl p-4">
                    <div className="text-center w-full max-w-full">
                        <p className="text-xl text-red-300">Đã xảy ra lỗi</p>
                        <p className="text-sm text-red-200 mt-2 whitespace-pre-wrap text-left bg-black/20 p-3 rounded-md max-w-full overflow-x-auto font-mono">{error}</p>
                         <Button onClick={onBackToMenu} variant="primary" className="mt-4 w-auto !py-2 !px-4 !text-sm">Về Menu</Button>
                    </div>
                </div>
            )}
            {gameState && !error && (
                <>
                    {/* Story Log */}
                    <div className="flex-grow bg-[#1d1526]/80 rounded-2xl overflow-y-auto p-6 min-h-0 border border-solid border-[#633aab]/70 shadow-[0_0_20px_rgba(99,58,171,0.4)] transition-all duration-300">
                        <StoryLog history={gameState.history} />
                    </div>
                    {/* Choice Box */}
                    <div className="flex-shrink-0 pt-4">
                        <ChoiceBox 
                            choices={latestTurn?.choices || []} 
                            onChoice={handlePlayerChoice}
                            isLoading={isLoading}
                        />
                    </div>
                </>
            )}
        </div>

        {/* NPC Codex */}
        <div className="flex-shrink-0 h-full min-h-0">
            {gameState && <NpcCodex npcs={gameState.npcs} />}
        </div>
      </main>

      <ExitConfirmationModal
        isOpen={isExitModalOpen}
        onClose={() => setIsExitModalOpen(false)}
        onSaveAndExit={handleSaveAndExit}
        onExitWithoutSaving={onBackToMenu}
      />
    </div>
  );
};

export default GameScreen;