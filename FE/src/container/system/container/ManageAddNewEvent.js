import React, { useState, useMemo, useRef, useEffect } from 'react';
import './ManageAddNewEvent.scss'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import { DataGrid } from '@mui/x-data-grid';
import { useCreateEventMutation, useGetClothesDataMutation } from '../../../store/slice/API/systemAPI';
import { useSelector, useDispatch } from 'react-redux'
import TextField from '@mui/material/TextField';
import _ from 'lodash'
import AutorenewIcon from '@mui/icons-material/Autorenew';
import DoneIcon from '@mui/icons-material/Done';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import { toast } from 'react-toastify';
import { Buffer } from 'buffer';
import Alert from '@mui/material/Alert';
function ManageAddNewEvent(props) {
    const defaultImgDiscountState = {
        bannerImg: '',
        backdropImg: '',
        header: '',
        title: '',
        action: '',
        discount: 0,
    }
    const dispatch = useDispatch()
    const [imgDiscountState, setImgDiscountState] = useState(defaultImgDiscountState);
    const [getClothesService, { data: productData, isLoading, isSuccess }] = useGetClothesDataMutation();
    const [createEventService, { isLoading: CraeteEventIsLoading }] = useCreateEventMutation();
    const [rows, setRows] = useState('');
    const [paginationModel, setPaginationModel] = useState({
        page: 0,
        pageSize: 5,
    });
    const [rowSelectionModel, setRowSelectionModel] = React.useState({
        type: 'include',
        ids: new Set(),
    });

    console.log('state', imgDiscountState)
    console.log('rowselectionModel', rowSelectionModel)
    console.log('clohes', productData)

    const rowCountRef = useRef(0);
    const rowCount = useMemo(() => {
        if (isLoading === false && productData && productData.DT) {
            if (productData.DT.rowCount !== undefined) {
                rowCountRef.current = productData.DT.rowCount;
            }
            return rowCountRef.current;
        }

    }, [isLoading]);

    useEffect(() => {
        // if (_.isEmpty(clothes)) {
        getClothes();
        // }
    }, [])

    useEffect(() => {
        if (isLoading === false && productData) {
            let arrRows = [];
            productData.DT.data.map((item) => {

                let itemEventImg = ''
                let eventName = ''
                if (item.Discounts[0].Event && item.Discounts[0].Event.bannerImg) {
                    itemEventImg = item.Discounts[0].Event.bannerImg
                }
                if (item.Discounts[0].Event && item.Discounts[0].Event.title) {
                    eventName = item.Discounts[0].Event.title
                }

                let obj = {
                    id: item.id,
                    image: item.RelevantImages[0].image,
                    name: item.name,
                    price: item.price,
                    discount: item.Discounts[0].value,
                    stock: item.Color_Sizes,
                    relevantImages: item.RelevantImages,
                    description: item.Markdowns[0].contentMarkdown,
                    event: itemEventImg,
                    eventName: eventName
                }


                arrRows.push(obj);
            })
            setRows(arrRows);
        }
    }, [isLoading])

    const getClothes = async () => {
        await getClothesService({
            type: 'PAGINATION',
            id: 0,
            page: paginationModel.page + 1,
            pageSize: paginationModel.pageSize,
            category: '',
            clothesType: '',
            color: '',
            size: '',
            priceRange: ''
        });
    }


    const handleAddImage = (img, type) => {
        let reader = new FileReader();
        reader.readAsDataURL(img);

        if (img && type === 'BANNER') {
            setTimeout(() => {
                setImgDiscountState({ ...imgDiscountState, bannerImg: reader.result })
            }, 500);

        }
        else if (img && type === 'BACKDROP') {
            setTimeout(() => {
                setImgDiscountState({ ...imgDiscountState, backdropImg: reader.result })
            }, 500);
        }

    }



    const handleChangePaginationPage = async (pageInfo) => {
        let res = await getClothesService({
            type: 'PAGINATION',
            page: pageInfo.page + 1,
            pageSize: pageInfo.pageSize,
            category: '',
            clothesType: '',
            color: '',
            size: '',
            priceRange: ''

        })

        if (res && res.data && res.data.EC === 0) {

        }
        setPaginationModel(pageInfo)
    }

    const handleOnchange = (name, value) => {
        let _imgDiscountState = _.cloneDeep(imgDiscountState);
        _imgDiscountState[name] = value;
        setImgDiscountState(_imgDiscountState)
    }

    const handleClearData = () => {
        setImgDiscountState(defaultImgDiscountState)
        setRowSelectionModel({
            type: 'include',
            ids: new Set(),
        })

    }

    const handleSubmit = async () => {

        let data = {
            header: imgDiscountState.header,
            title: imgDiscountState.title,
            action: imgDiscountState.action,
            discount: imgDiscountState.discount,
            arrDiscountProductId: rowSelectionModel.filter((item) => { return typeof item === 'number' }),
            bannerImg: imgDiscountState.bannerImg,
            backdropImg: imgDiscountState.backdropImg,
        }

        let res = await createEventService(data);
        if (res && res.data && res.data.EM) {
            toast(res.data.EM)
        }

    }

    const columns = [
        { field: 'id', headerName: 'ID', width: 90 },
        {
            field: 'image',
            headerName: 'Image',
            width: 130,
            renderCell: (params) => <img width={65} src={params.value} />,
        },
        {
            field: 'name',
            headerName: 'Name',
            width: 350,
            editable: false,
        },
        {
            field: 'price',
            headerName: 'Price ($)',
            width: 120,
            editable: false,
        },
        {
            field: 'stock',
            headerName: 'Stock (item)',
            width: 100,
            renderCell: (params) => {

                let stockData = params.value;
                let stockTotal = 0;
                stockData.map(item => {
                    stockTotal = stockTotal + (+item.stock);
                })
                return (
                    <>
                        {stockTotal}
                    </>
                )
            }
        },

        {
            field: 'discount',
            headerName: 'Discount',
            width: 120,
            renderCell: (params) => <>{params.value}%</>,
            editable: false,
        },

        {
            field: 'event',
            headerName: 'Event',
            width: 180,
            renderCell: (params) => <img style={{ objectFit: 'cover', objectPosition: 'center' }} width={160} src={params.value} />,
        },
        {
            field: 'eventName',
            headerName: 'Event Name',
            width: 150,
            renderCell: (params) => <>{params.value}</>,
            editable: false,
        },




    ];



    return (
        <div className='manage-add-new-discount-container'>

            <div className='header-content'>
                <AutoAwesomeIcon className='icon'></AutoAwesomeIcon>
                <h5 className='header'>Add new discount event</h5>
            </div>

            <div className='inf-group'>


                <div className='item'>
                    <TextField
                        onChange={(event) => handleOnchange('header', event.target.value)}
                        value={imgDiscountState.header}
                        helperText="Main header of banner"
                        id="outlined-basic"
                        label="Header"
                        variant="outlined" />
                </div>

                <div className='item'>
                    <TextField
                        onChange={(event) => handleOnchange('title', event.target.value)}
                        value={imgDiscountState.title}
                        helperText="Second paragraph inside banner"
                        id="outlined-basic"
                        label="Title"
                        variant="outlined" />
                </div>

                <div className='item'>
                    <TextField
                        onChange={(event) => handleOnchange('action', event.target.value)}
                        value={imgDiscountState.action}
                        helperText="Bottom text"
                        id="outlined-basic"
                        label="Action"
                        variant="outlined" />
                </div>

                <div className='item'>
                    <FormControl fullWidth sx={{}}>
                        <InputLabel htmlFor="outlined-adornment-amount">Amount</InputLabel>
                        <OutlinedInput
                            value={imgDiscountState.discount}
                            onChange={(event) => handleOnchange('discount', event.target.value)}
                            id="outlined-adornment-amount"
                            label="Amount"
                            startAdornment={<InputAdornment position="start">%</InputAdornment>}
                            variant="outlined" />
                    </FormControl>

                </div>

                <div className='content-right'>

                    <div className='button'>
                        <button
                            onClick={() => handleClearData()}
                            className='button-container btn1'>
                            <AutorenewIcon style={{ fontSize: "130%" }}></AutorenewIcon>
                            <span>Resest</span>
                        </button>
                    </div>

                    <div className='button'>
                        <button
                            onClick={() => handleSubmit()}
                            className='button-container'>

                            {
                                CraeteEventIsLoading === false ?
                                    <>
                                        <DoneIcon style={{ fontSize: "130%" }}></DoneIcon>
                                        <span>Add event</span>
                                    </>
                                    :
                                    <CircularProgress style={{ height: "30px", width: "30px" }}></CircularProgress>
                            }


                        </button>
                    </div>
                </div>


            </div>

            <div className='discount-images'>

                <div className='content-left'>

                    <div
                        style={{
                            backgroundImage: imgDiscountState.bannerImg ? `URL(${imgDiscountState.bannerImg})` : ''
                        }}
                        className='add-new-img'>

                        <input
                            type='file'
                            className='img-input'
                            onChange={(event) => handleAddImage(event.target.files[0], 'BANNER')}
                        >
                        </input>
                        {
                            !imgDiscountState.bannerImg &&
                            <AddPhotoAlternateIcon
                                color='primary'
                                className='img-icon'
                            />

                        }



                    </div>

                    <span className='tips'>* img smaller than 1700px and larger than 1000px</span>
                </div>


                <div className='content-right'>

                    <div
                        style={{
                            backgroundImage: imgDiscountState.backdropImg ? `URL(${imgDiscountState.backdropImg})` : ''
                        }}
                        className='add-new-img'>
                        <input
                            type='file'
                            className='img-input'
                            onChange={(event) => handleAddImage(event.target.files[0], 'BACKDROP')}
                        >
                        </input>
                        {
                            !imgDiscountState.backdropImg &&
                            <AddPhotoAlternateIcon
                                color='primary'
                                className='img-icon'
                            />

                        }


                    </div>

                    <span className='tips'>* img smaller than 434px and larger than 350px</span>
                </div>



            </div>

            <Alert style={{ marginTop: '30px', width: '100%' }} severity="info">Admin should'nt adds Header, Title and Action text incase on banner image has been contained event information paragraphs.</Alert>



            <div className='list-clothes'>

                <div className='header-content'>
                    <AutoAwesomeIcon className='icon'></AutoAwesomeIcon>
                    <h5 className='header'>Choose products belong to event</h5>
                </div>


                <DataGrid
                    rows={rows}
                    columns={columns}
                    loading={isLoading}
                    initialState={{
                        pagination: {
                            paginationModel: paginationModel,
                        },
                    }}
                    onRowSelectionModelChange={(newRowSelectionModel) => {
                        console.log('newRowSelectionModel', newRowSelectionModel)
                        setRowSelectionModel(newRowSelectionModel);
                    }}
                    onPaginationModelChange={handleChangePaginationPage}
                    rowSelectionModel={rowSelectionModel}
                    rowCount={+rowCount}
                    paginationMode="server"
                    sx={{ marginTop: 2 }}
                    rowHeight={100}
                    checkboxSelection
                    keepNonExistentRowsSelected
                />
            </div>



        </div>
    );
}

export default ManageAddNewEvent;