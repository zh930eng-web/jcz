import { request } from "../request";

export const getCheckpointInfoReqPath = "/learn/checkpoint";

export function getCheckpointInfoReq({ name, type }) {
    return request({
        url: getCheckpointInfoReqPath,
        method: "get",
        params: {
            group_id: name,
            type,
        },
    });
}
