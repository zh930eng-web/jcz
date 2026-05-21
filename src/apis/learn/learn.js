import { request } from "../request";

export const getLearnInfoReqPath = "/learn";

export function getLearnInfoReq({ name, type }) {
    return request({
        url: getLearnInfoReqPath,
        method: "get",
        params: {
            name,
            type,
        },
    });
}

export function setLearnInfoReq({ name, type, is_checkpoint }) {
    return request({
        url: getLearnInfoReqPath,
        method: "post",
        data: {
            name,
            type,
            is_checkpoint,
        },
    });
}
