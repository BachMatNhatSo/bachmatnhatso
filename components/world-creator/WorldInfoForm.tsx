import React, { useState } from 'react';
import { WorldCreationState } from '../../types';
import FormSection from './FormSection';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';
import ToggleSwitch from '../ui/ToggleSwitch';
import { useSettings } from '../../hooks/useSettings';
import { SparklesIcon } from '../icons/SparklesIcon';
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from '@google/genai';

interface WorldInfoFormProps {
    state: WorldCreationState;
    setState: React.Dispatch<React.SetStateAction<WorldCreationState>>;
    settingsHook: ReturnType<typeof useSettings>;
}

const WorldInfoForm: React.FC<WorldInfoFormProps> = ({ state, setState, settingsHook }) => {
    const [isLoading, setIsLoading] = useState(false);
    const { geminiService } = settingsHook;

    const handleGenerateDescription = async () => {
        if (!geminiService || !state.genre) {
            alert("Vui lòng nhập thể loại vị diện trước khi tạo.");
            return;
        }
        setIsLoading(true);

        let prompt = `Dựa trên thể loại '${state.genre}' và bối cảnh sơ bộ '${state.description}', hãy viết một đoạn mô tả chi tiết, sống động và hấp dẫn cho thế giới này trong khoảng 5 đến 7 dòng. Tập trung vào việc tạo ra một không khí độc đáo, gợi mở về các cuộc phiêu lưu, âm mưu, và những bí mật có thể khám phá.`;
        
        if (state.isNsfw) {
            prompt += " Hãy lồng ghép các yếu tố trưởng thành, nhạy cảm một cách tự nhiên vào bối cảnh chung của thế giới, cho thấy nó là một phần của xã hội, văn hóa hoặc các mối nguy hiểm, thay vì chỉ tập trung riêng vào chúng.";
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
            setState(s => ({ ...s, description: text }));
        } catch (error) {
            console.error("Error generating world description:", error);
            alert("Đã xảy ra lỗi khi tạo mô tả. Vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <FormSection title="Thông Tin Vị Diện" description="Đặt nền móng cho thế giới mà bạn sắp thống trị.">
            <InputField
                label="Thể loại Vị Diện"
                id="genre"
                placeholder="VD: Tiên hiệp, Tận thế, Hoan dâm thế giới..."
                value={state.genre}
                onChange={e => setState(s => ({ ...s, genre: e.target.value }))}
            />
            <TextareaField
                label="Mô tả Bối Cảnh"
                id="description"
                placeholder="Mô tả chi tiết về bối cảnh, lịch sử, các thế lực chính..."
                value={state.description}
                onChange={e => setState(s => ({ ...s, description: e.target.value }))}
                rows={5}
                button={
                    <button onClick={handleGenerateDescription} disabled={isLoading} className="absolute bottom-3 right-3 text-[#a08cb6] hover:text-[#e02585] disabled:text-gray-500 transition-colors p-1 rounded-full bg-black/20 hover:bg-black/40">
                       <SparklesIcon isLoading={isLoading} />
                    </button>
                }
            />
            <ToggleSwitch
                label="Chế độ 18+ (NSFW)"
                id="nsfw-toggle"
                enabled={state.isNsfw}
                setEnabled={enabled => setState(s => ({ ...s, isNsfw: enabled }))}
                description="Cốt truyện sẽ chứa các tình huống và mô tả tình dục không che đậy."
            />
        </FormSection>
    )
}

export default WorldInfoForm;