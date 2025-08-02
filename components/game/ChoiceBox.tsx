import React, { useState } from 'react';
import Button from '../ui/Button';

interface ChoiceBoxProps {
    choices: string[];
    onChoice: (choice: string) => void;
    isLoading: boolean;
}

const ChoiceBox: React.FC<ChoiceBoxProps> = ({ choices, onChoice, isLoading }) => {
    const [customAction, setCustomAction] = useState('');

    const handleCustomAction = () => {
        if (!isLoading && customAction.trim()) {
            onChoice(customAction.trim());
            setCustomAction(''); // Clear input after submit
        }
    };

    return (
        <div className="bg-[#1d1526]/80 rounded-2xl p-4 border border-solid border-[#633aab]/70 shadow-[0_0_20px_rgba(99,58,171,0.4)] transition-all duration-300">
            {isLoading && choices.length === 0 ? (
                 <p className="text-center text-lg text-[#a08cb6] animate-pulse">AI đang viết...</p>
            ) : (
                <div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {choices.map((choice, index) => (
                            <Button
                                key={index}
                                onClick={() => onChoice(choice)}
                                disabled={isLoading}
                                variant="choice"
                            >
                                {choice}
                            </Button>
                        ))}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-[#3a2d47]/50">
                        <p className="text-center text-sm text-[#a08cb6] mb-2">Hoặc, tự do hành động:</p>
                        <div className="group relative flex items-center bg-[#120c18] rounded-lg border-2 border-[#3a2d47] transition-all duration-300 focus-within:border-[#e02585] focus-within:shadow-[0_0_12px_rgba(224,37,133,0.5)]">
                            <input
                                id="custom-action"
                                placeholder="Nhập hành động của bạn..."
                                value={customAction}
                                onChange={(e) => setCustomAction(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleCustomAction(); }}
                                disabled={isLoading}
                                className="flex-grow bg-transparent border-0 focus:ring-0 py-2.5 px-4 text-base w-full text-white placeholder:text-[#a08cb6]/50"
                            />
                            <Button
                                onClick={handleCustomAction}
                                disabled={isLoading || !customAction.trim()}
                                className="!w-auto flex-shrink-0 !py-1.5 !px-4 !text-sm !rounded-md mr-2"
                            >
                                Gửi
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChoiceBox;