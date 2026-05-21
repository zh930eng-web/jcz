import { request } from "../request";

export const timeReqPath = "/learn/time";

export function postTimeReq() {
    return request({
        url: timeReqPath,
        method: "post",
    });
}

export function getTimeReq({ page_idx, page_size }) {
    return request({
        url: timeReqPath,
        method: "get",
        params: {
            page_idx,
            page_size,
        },
    });
}
