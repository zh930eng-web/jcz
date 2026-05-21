import { request } from "../request";

export const postVideoReqPath = "/learn/video";

export function postVideoReq(formData) {
    return request({
        url: postVideoReqPath,
        method: "post",
        data: formData,
    });
}
