import React, { useEffect, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';
import { Autoplay, Navigation, Pagination, Scrollbar, A11y } from 'swiper/modules';
import './HomeBanner.scss';
import { useGetEventMutation } from '../../../store/slice/API/systemAPI';
import { useNavigate } from 'react-router';
function HomeBanner(props) {

    const [getEventService, { data, isLoading }] = useGetEventMutation();
    const [eventData, setEventData] = useState();
    const navigate = useNavigate();
    console.log('state', eventData)

    useEffect(() => {
        handleGetEventService()
    }, [])

    useEffect(() => {
        if (isLoading === false && data && data.DT) {
            setEventData(data.DT)
        }
    }, [isLoading])

    const handleGetEventService = async () => {
        await getEventService({
            type: 'ALL',
            eventId: 0,
        })
    }

    return (
        <div className='home-banner-container'>
            <Swiper
                // install Swiper modules
                modules={[Navigation, A11y]}
                spaceBetween={0}
                slidesPerView={1}
                navigation
            // autoplay={{
            //     delay: 5000,
            //     disableOnInteraction: false,
            // }}
            >


                {
                    eventData && eventData.length > 0 && eventData.map((item) => {
                        return (
                            <SwiperSlide>
                                <div
                                    onClick={() => { navigate(`/list?eventId=${item.id}`) }}
                                    style={{ backgroundImage: "url(" + `${item.bannerImg}` + ")" }}
                                    className='banner-cover'>
                                    <span className='text-1'>{item.header}</span>
                                    <span className='text-2'>{item.title}</span>
                                    <span className='text-3'>{item.action}</span>
                                </div>
                            </SwiperSlide>
                        )
                    })
                }



            </Swiper>
        </div >
    );
}

export default HomeBanner;