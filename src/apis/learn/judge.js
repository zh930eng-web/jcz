import { request } from "../request";

export const getIsLearnedReqPath = "/learn/judge";

export function getIsLearnedReq(name) {
    return request({
        url: getIsLearnedReqPath,
        method: "get",
        params: {
            name,
            type: "element",
        },
    });
}
