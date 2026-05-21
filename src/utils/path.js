import { SERVER_URL } from "@/constants/request";

export const getFullImgPath = (path) => {
    return `${SERVER_URL}/oss/${path}.jpg`;
};

export const getFullVideoPath = (path) => {
    return `${SERVER_URL}/oss/${path}.mp4`;
};

export const getFullAudioPath = (path) => {
    return `${SERVER_URL}/oss/${path}.mp3`;
};

export const typeMap = {
    phoneme: "element",
    character: "char",
    word: "word",
    sentence: "sentence",
};

export const UITypeMap = {
    phoneme: "音素",
    character: "单字",
    word: "词语",
    sentence: "句子",
};
