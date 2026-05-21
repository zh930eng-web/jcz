import { request } from "../request";

export const getSidebarReqPath = "/learn/sidebar";

export function getSidebarReq(type) {
    return request({
        url: getSidebarReqPath,
        method: "get",
        params: {
            type,
        },
    });
}
