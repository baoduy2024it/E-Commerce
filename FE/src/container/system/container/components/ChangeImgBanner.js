import React, { useEffect, useState } from 'react';
import './ChangeImgBanner.scss'
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import _ from 'lodash';
function ChangeImgBanner(props) {

    const [eventDataToChange, setEventDataToChange] = useState();
    console.log('event to change', eventDataToChange)
    useEffect(() => {
        if (props.eventDataToChange) {
            setEventDataToChange(props.eventDataToChange[0])
            console.log('prop', props.eventDataToChange)
        }
    }, [])

    const handleAddImage = (img, type) => {
        let reader = new FileReader();
        reader.readAsDataURL(img);
        let _rows = _.cloneDeep(props.rows);
        let _eventDataToChange = _.cloneDeep(eventDataToChange)

        if (img && type === 'BANNER') {


            setTimeout(() => {

                _eventDataToChange.bannerImg = reader.result
                let newRows = _rows.map(item => {
                    if (item.id === eventDataToChange.id) {
                        return _eventDataToChange;
                    }
                    else { return item }

                })
                props.setRows(newRows)
                setEventDataToChange(_eventDataToChange)
            }, 500);

        }
        else if (img && type === 'BACKDROP') {
            setTimeout(() => {
                _eventDataToChange.backdropImg = reader.result

                let newRows = _rows.map(item => {
                    if (item.id === eventDataToChange.id) {

                        return _eventDataToChange;

                    }
                    else { return item }

                })

                props.setRows(newRows)
                setEventDataToChange(_eventDataToChange)
            }, 500);
        }

    }
    return (
        <div className='img-modal-container'>
            <div className='discount-images'>


                <div className='content-right'>

                    <div
                        style={{
                            backgroundImage: eventDataToChange && eventDataToChange.backdropImg ? `URL(${eventDataToChange.backdropImg})` : ''
                        }}
                        className='add-new-img'>
                        <input
                            type='file'
                            className='img-input'
                            onChange={(event) => handleAddImage(event.target.files[0], 'BACKDROP')}
                        >
                        </input>
                        {
                            (!eventDataToChange || !eventDataToChange.backdropImg) &&
                            <AddPhotoAlternateIcon
                                color='primary'
                                className='img-icon'
                            />

                        }


                    </div>

                    <span className='tips'>* img smaller than 434px and larger than 350px</span>
                </div>


                <div className='content-left'>

                    <div
                        style={{
                            backgroundImage: eventDataToChange && eventDataToChange.bannerImg ? `URL(${eventDataToChange.bannerImg})` : ''
                        }}
                        className='add-new-img'>

                        <input
                            type='file'
                            className='img-input'
                            onChange={(event) => handleAddImage(event.target.files[0], 'BANNER')}
                        >
                        </input>
                        {
                            (!eventDataToChange || !eventDataToChange.bannerImg) &&
                            <AddPhotoAlternateIcon
                                color='primary'
                                className='img-icon'
                            />

                        }



                    </div>

                    <span className='tips'>* img smaller than 1700px and larger than 1000px</span>
                </div>





            </div>
        </div>
    );
}

export default ChangeImgBanner;