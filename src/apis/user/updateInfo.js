import { request } from "../request";

export const updateInfoReqPath = "/user/update_info";

export function updateInfoReq(data) {
    return request({
        url: updateInfoReqPath,
        method: "post",
        data: data,
    });
}
