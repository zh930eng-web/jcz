import { request } from "../request";

export const registerReqPath = "/user/register";

export function registerReq(data) {
    return request({
        url: registerReqPath,
        method: "post",
        data: data,
    });
}
