import React, { useState } from 'react';
import { WorldCreationState } from '../../types';
import FormSection from './FormSection';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';
import { useSettings } from '../../hooks/useSettings';
import { SparklesIcon } from '../icons/SparklesIcon';
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from '@google/genai';

interface CharacterInfoFormProps {
    state: WorldCreationState;
    setState: React.Dispatch<React.SetStateAction<WorldCreationState>>;
    settingsHook: ReturnType<typeof useSettings>;
}

const CharacterInfoForm: React.FC<CharacterInfoFormProps> = ({ state, setState, settingsHook }) => {
    const [isLoading, setIsLoading] = useState(false);
    const { geminiService } = settingsHook;
    
    const handleCharacterChange = (field: string, value: any) => {
        setState(s => ({ ...s, character: { ...s.character, [field]: value } }));
    };

    const handleGenerateBiography = async () => {
         if (!geminiService) {
            alert("Dịch vụ AI chưa sẵn sàng.");
            return;
        }
        setIsLoading(true);

        let prompt = `Với bối cảnh là một thế giới thuộc thể loại '${state.genre || 'chưa xác định'}', hãy viết một tiểu sử từ 3 đến 7 dòng cho nhân vật có thông tin sau:
- Tên: ${state.character.name || 'Chưa có tên'}
- Giới tính: ${state.character.gender === 'Tự định nghĩa' ? state.character.customGender : state.character.gender}
- Tính cách: ${state.character.personality || 'Chưa xác định'}
- Gợi ý tiểu sử ban đầu (nếu có): ${state.character.biography || 'Không có'}

Hãy tập trung vào việc tạo ra một câu chuyện nền độc đáo, giải thích nguồn gốc và động lực của nhân vật trong thế giới đó, gợi mở về một mục tiêu hoặc một cuộc phiêu lưu trong tương lai.`;

        if (state.isNsfw) {
            prompt += "\nNếu có các yếu tố trưởng thành hoặc nhạy cảm và những trải nghiệm (kể cả tình dục) trong quá khứ, hãy mô tả chúng như những sự kiện quan trọng định hình nên con người và mục tiêu của nhân vật, thay vì chỉ là những trải nghiệm riêng lẻ.";
        }
        
        try {
            const safetySettings = state.isNsfw ? [
                { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
            ] : [];

            const response = await geminiService.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    safetySettings: safetySettings,
                },
            });
            const text = response.text;
            handleCharacterChange('biography', text);
        } catch (error) {
            console.error("Error generating character biography:", error);
            alert("Đã xảy ra lỗi khi tạo tiểu sử. Vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <FormSection title="Thông Tin Nhân Vật" description="Kiến tạo linh hồn sẽ khuấy đảo vị diện này.">
            <InputField
                label="Tên Nhân Vật"
                id="char-name"
                placeholder="Tên gọi của bạn"
                value={state.character.name}
                onChange={e => handleCharacterChange('name', e.target.value)}
            />
            
            <div>
                <label className="block text-sm font-medium text-[#e8dff5] mb-2">Giới tính</label>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                    {['Nam', 'Nữ', 'Tự định nghĩa'].map(g => (
                        <label key={g} className="flex items-center cursor-pointer">
                            <input
                                type="radio"
                                name="gender"
                                value={g}
                                checked={state.character.gender === g}
                                onChange={() => handleCharacterChange('gender', g)}
                                className="h-4 w-4 text-[#e02585] bg-[#120c18] border-[#3a2d47] focus:ring-[#e02585] focus:ring-offset-[#1d1526]"
                            />
                            <span className="ml-2 text-sm text-[#e8dff5]">{g}</span>
                        </label>
                    ))}
                </div>
                 {state.character.gender === 'Tự định nghĩa' && (
                    <div className="mt-3">
                        <InputField
                            id="custom-gender"
                            placeholder="Nhập giới tính của bạn"
                            value={state.character.customGender}
                            onChange={e => handleCharacterChange('customGender', e.target.value)}
                        />
                    </div>
                )}
            </div>

            <InputField
                label="Tính cách"
                id="char-personality"
                placeholder="Lạnh lùng, tà ác, dâm đãng, chính nghĩa..."
                value={state.character.personality}
                onChange={e => handleCharacterChange('personality', e.target.value)}
            />

            <TextareaField
                label="Tiểu sử"
                id="char-bio"
                placeholder="Nguồn gốc, quá khứ, mục tiêu của nhân vật..."
                value={state.character.biography}
                onChange={e => handleCharacterChange('biography', e.target.value)}
                rows={5}
                button={
                     <button onClick={handleGenerateBiography} disabled={isLoading} className="absolute bottom-3 right-3 text-[#a08cb6] hover:text-[#e02585] disabled:text-gray-500 transition-colors p-1 rounded-full bg-black/20 hover:bg-black/40">
                       <SparklesIcon isLoading={isLoading} />
                    </button>
                }
            />

            <InputField
                label="Kỹ năng / Quyền năng khởi đầu"
                id="char-skills"
                placeholder="Tách biệt bởi dấu phẩy. VD: Đọc tâm trí, Vô ảnh cước,..."
                value={state.character.skills}
                onChange={e => handleCharacterChange('skills', e.target.value)}
            />
        </FormSection>
    )
}

export default CharacterInfoForm;