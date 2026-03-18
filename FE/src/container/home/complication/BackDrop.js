import React, { useEffect, useState } from 'react';
import { useGetEventMutation } from '../../../store/slice/API/systemAPI';
import './BackDrop.scss'
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';
import { Autoplay, Navigation, Pagination, Scrollbar, A11y } from 'swiper/modules';
import dayjs from 'dayjs'
import { useNavigate } from 'react-router';
function BackDrop(props) {
    const [backDropData, setBackDropData] = useState();
    const [getEventService, { data, isLoading }] = useGetEventMutation();
    const [isOpen, setIsOpen] = useState(true)
    const [curTime, setTime] = useState(dayjs().get('y') + " " + dayjs().get('month') + " " + dayjs().get('D'))
    const naviage = useNavigate()
    console.log('backdropData', backDropData)

    useEffect(() => {
        handleGetEventService()
        if (curTime === localStorage.getItem("closeBackDropModal")) {
            setIsOpen(false);
        }
    }, [])

    useEffect(() => {
        if (isLoading === false && data && data.DT) {
            setBackDropData(data.DT)
        }
    }, [isLoading])

    const handleGetEventService = async () => {
        await getEventService({
            type: 'ALL',
            id: 0,
            page: 0,
            pageSize: 0,
        })

    }

    const handleNotOpenToDay = () => {
        localStorage.setItem("closeBackDropModal", curTime);
        setIsOpen(false)
    }


    return (
        <div className={isOpen === true ? 'backdrop-container' : 'backdrop-container hide'} >
            <div className='content-top'>
                <Swiper
                    // install Swiper modules
                    modules={[Navigation, A11y, Pagination, Autoplay]}
                    spaceBetween={0}
                    pagination={true}
                    slidesPerView={1}
                    navigation
                    autoplay={{
                        delay: 5000,
                        disableOnInteraction: false,
                    }}
                >


                    {
                        backDropData && backDropData.length > 0 && backDropData.map((item) => {
                            return (
                                <SwiperSlide>
                                    <div
                                        onClick={() => { naviage(`/list?eventId=${item.id}`) }}
                                        style={{ backgroundImage: "url(" + `${item.backdropImg}` + ")" }}
                                        className='banner-cover'>
                                    </div>
                                </SwiperSlide>
                            )
                        })
                    }



                </Swiper>
            </div>

            <div className='content-bottom'>

                <button>
                    <span
                        onClick={() => handleNotOpenToDay()}
                        className='text-1'>Not Open Today</span>
                    <div>|</div>
                    <span
                        onClick={() => setIsOpen(false)}
                        className='text-2'>Close</span>
                </button>
            </div>

        </div>
    );
}

export default BackDrop;