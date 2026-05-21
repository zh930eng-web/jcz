import { request } from "../request";

// AI 评分评估
export function postAIEvaluationReq(formData) {
    return request({
        url: "/learn/aiEvaluation",
        method: "post",
        data: formData,
    });
}

// AI 生图
export function getAIImageReq(params) {
    return request({
        url: "/learn/aiImage",
        method: "get",
        params,
    });
}
