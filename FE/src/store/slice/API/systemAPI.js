import { createApi } from "@reduxjs/toolkit/query/react";
import axiosInstance from '../../../config/axios'

const axiosBaseQuery = ({ baseUrl } = { baseUrl: "" }) =>
    async ({ url, method, data, params, headers, body }) => {
        try {
            const result = await axiosInstance({
                url: baseUrl + url,
                method,
                data,
                params,
                headers,
                body,
            });
            return Promise.resolve(result);
        } catch (axiosError) {
            return Promise.reject(axiosError?.response?.data);
        }
    };

export const clothesAPI = createApi({
    reducerPath: 'systemAPI',
    baseQuery: axiosBaseQuery({
        // baseUrl: 'http://3.0.175.103:8080',
        baseUrl: 'http://localhost:8080',
    }),
    endpoints: (build) => ({

        createClothes: build.mutation({
            query: (clothesData) => (
                {
                    url: '/api/clothes/create',
                    method: 'post',
                    data: clothesData,
                })
        }),

        getClothesData: build.mutation({
            query: (params) => {
                return {
                    url: `/api/clothes/get?type=${params.type}&id=${params.id}&page=${params.page}&pageSize=${params.pageSize}&color=${params.color}&size=${params.size}&priceRange=${params.priceRange}&clothesType=${params.clothesType}&category=${params.category}&keyWord=${params.keyWord ? params.keyWord : ''}&eventId=${params.eventId ? params.eventId : ''}`,
                    method: 'get',
                }
            }
        }),

        updateClothes: build.mutation({
            query: (payload) => {
                return {
                    url: `/api/clothes/update`,
                    method: 'put',
                    data: payload
                }
            }
        }),

        deleteClothes: build.mutation({
            query: (id) => {
                return {
                    url: `/api/clothes/delete`,
                    method: 'delete',
                    params: { id: id }
                }
            }
        }),

        createEvent: build.mutation({
            query: (eventData) => (
                {
                    url: '/api/event/create',
                    method: 'post',
                    data: eventData,
                })
        }),

        getEvent: build.mutation({
            query: (params) => {
                return {
                    url: `/api/event/get?type=${params.type}&id=${params.id}&page=${params.page}&pageSize=${params.pageSize}`,
                    method: 'get',
                }
            }
        }),

        updateEvent: build.mutation({
            query: (payload) => {
                return {
                    url: `/api/event/update`,
                    method: 'put',
                    data: payload
                }
            }
        }),

        deleteEvent: build.mutation({
            query: (id) => {
                return {
                    url: `/api/event/delete`,
                    method: 'delete',
                    params: { id: id }
                }
            }
        }),





    }),
})


export const { useCreateClothesMutation, useGetClothesDataMutation,
    useUpdateClothesMutation, useDeleteClothesMutation,
    useCreateEventMutation, useUpdateEventMutation, useDeleteEventMutation,
    useGetEventMutation

} = clothesAPI
