import React, { useEffect, useState, useRef, useMemo } from 'react';
import './ManageEvent.scss'
import { useDeleteEventMutation, useGetEventMutation, useUpdateEventMutation } from '../../../store/slice/API/systemAPI';
import { toast } from 'react-toastify';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import Backdrop from '@mui/material/Backdrop';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Close';
import _ from 'lodash'
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { Box, IconButton } from '@mui/material';
import {
    GridRowModes,
    GridActionsCellItem,
    GridRowEditStopReasons,
} from '@mui/x-data-grid';
import ChangeImgBanner from './components/ChangeImgBanner';
import DeleteConfirm from './components/DeleteConfirm';

function ManageEvent(props) {
    const [getEventService, { data, isLoading }] = useGetEventMutation();
    const [updateEventService, { data: updateData, isLoading: updateIsLoading }] = useUpdateEventMutation();
    const [deleteEventService, { data: deleteData, isLoading: deleteIsLoading }] = useDeleteEventMutation();
    const [rows, setRows] = useState('');
    const [rowModesModel, setRowModesModel] = useState({});
    const [paginationModel, setPaginationModel] = React.useState({
        page: 0,
        pageSize: 5,
    });
    const [isOpenChangeImgModal, setIsOpenChangeImgModal] = useState(false);
    const [idOfClothesToChange, setIdOfClothesToChange] = useState(0);
    const [isOpenDeleteModal, setIsOpenDeleteModal] = useState(false)
    const rowCountRef = useRef(0);

    const rowCount = useMemo(() => {
        if (isLoading === false && data && data.DT) {
            if (data.DT.rowCount !== undefined) {
                rowCountRef.current = data.DT.rowCount;
            }
            return rowCountRef.current;
        }

    }, [isLoading]);

    console.log('data', data)
    console.log('id', idOfClothesToChange)
    console.log("rows", rows)
    console.log('row mode model', rowModesModel)

    useEffect(() => {
        handleGetEventService();
    }, [])

    useEffect(() => {
        if (isLoading === false && data && data.DT) {
            let arrRows = [];
            data.DT.map((item) => {
                let obj = {
                    id: item.id,
                    bannerImg: item.bannerImg,
                    backdropImg: item.backdropImg,
                    header: item.header,
                    title: item.title,
                    action: item.action,
                }


                arrRows.push(obj);
            })
            setRows(arrRows);
        }
    }, [isLoading])

    useEffect(() => {

        if (updateIsLoading === false && updateData) {
            toast(updateData.EM);
        }
    }, [updateIsLoading])

    useEffect(() => {
        if (deleteIsLoading === false && deleteData) {
            toast(deleteData.EM);
            handleOpenDeleteModal(!isOpenDeleteModal)
        }
    }, [deleteIsLoading])



    const handleGetEventService = async () => {
        await getEventService({
            type: 'ALL',
            id: 0,
            page: 0,
            pageSize: 0,
        })

    }

    //My function
    const handleChangePaginationPage = async (pageInfo) => {
        let res = await getEventService({
            type: 'PAGINATION',
            page: pageInfo.page + 1,
            pageSize: pageInfo.pageSize,
            eventId: 0
        })

        if (res && res.data && res.data.EC === 0) {

        }
        setPaginationModel(pageInfo)
    }


    const handleOpenChangeImgModal = (id) => {
        if (!_.isEmpty(rowModesModel) && rowModesModel[id ? id : idOfClothesToChange].mode === 'edit') {
            setIsOpenChangeImgModal(!isOpenChangeImgModal)
            setIdOfClothesToChange(id);
        }
    }

    const handleOpenDeleteModal = (id) => {
        setIsOpenDeleteModal(!isOpenDeleteModal)
        setIdOfClothesToChange(id)
    }

    const handleDeleteClick = async () => {
        await deleteEventService(idOfClothesToChange)
    }

    //MUI material function


    const handleRowEditStop = (params, event) => {
        if (params.reason === GridRowEditStopReasons.rowFocusOut) {
            event.defaultMuiPrevented = true;
        }
    };

    const handleEditClick = (id) => () => {
        setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.Edit } });
    };

    const handleSaveClick = (id) => () => {
        setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.View } });
    };

    const handleCancelClick = (id) => () => {
        setRowModesModel({
            ...rowModesModel,
            [id]: { mode: GridRowModes.View, ignoreModifications: true },
        });

        const editedRow = rows.find((row) => row.id === id);
        if (editedRow.isNew) {
            setRows(rows.filter((row) => row.id !== id));
        }
    };
    const handleRowModesModelChange = (newRowModesModel) => {
        setRowModesModel(newRowModesModel);
    };

    const processRowUpdate = async (newRow, type) => {
        const updatedRow = { ...newRow, isNew: false };
        console.log('updated row', updatedRow)
        await updateEventService(updatedRow)
        return updatedRow;
    }


    const columns = [
        { field: 'id', headerName: 'ID', width: 90 },
        {
            field: 'backdropImg',
            headerName: 'Backdrop Image',
            width: 130,
            editable: false,
            renderCell: (params) => <img onClick={() => handleOpenChangeImgModal(params.id)} width={65} src={params.value} />,
        },
        {
            field: 'bannerImg',
            headerName: 'Banner Image',
            width: 250,
            editable: false,
            renderCell: (params) => <img onClick={() => handleOpenChangeImgModal(params.id)} width={200} src={params.value} />,
        },
        {
            field: 'header',
            headerName: 'Header',
            width: 300,
            editable: true,
        },
        {
            field: 'title',
            headerName: 'Title',
            width: 250,
            editable: true,
        },
        {
            field: 'action',
            headerName: 'Action',
            width: 100,
            renderCell: (params) => <>{params.value}</>,
            editable: true,
        },
        {
            field: 'actions',
            type: 'actions',
            headerName: 'Actions',
            width: 100,
            cellClassName: 'actions',
            getActions: ({ id }) => {
                const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;

                if (isInEditMode) {
                    return [
                        <GridActionsCellItem
                            icon={<SaveIcon />}
                            label="Save"
                            sx={{
                                color: 'primary.main',
                            }}
                            onClick={handleSaveClick(id)}
                        />,
                        <GridActionsCellItem
                            icon={<CancelIcon />}
                            label="Cancel"
                            className="textPrimary"
                            onClick={handleCancelClick(id)}
                            color="inherit"
                        />,
                    ];
                }

                return [
                    <GridActionsCellItem
                        icon={<EditIcon />}
                        label="Edit"
                        className="textPrimary"
                        onClick={handleEditClick(id)}
                        color="inherit"
                    />,
                    <GridActionsCellItem
                        icon={<DeleteIcon />}
                        label="Delete"
                        onClick={() => handleOpenDeleteModal(id)}
                        color="inherit"
                    />,
                ];
            },
        },

    ];

    return (
        <div className='manage-event-container'>
            <DataGrid
                rows={rows}
                columns={columns}
                loading={isLoading}
                initialState={{
                    pagination: {
                        paginationModel: paginationModel,
                    },
                }}
                onPaginationModelChange={handleChangePaginationPage}
                rowCount={+rowCount}
                pageSizeOptions={[5, 10, 25]}
                disableRowSelectionOnClick
                editMode="row"
                rowModesModel={rowModesModel}
                paginationMode="server"
                onRowModesModelChange={handleRowModesModelChange}
                onRowEditStop={handleRowEditStop}
                processRowUpdate={processRowUpdate}
                slotProps={{
                    toolbar: { setRows, setRowModesModel },

                }}
                sx={{ marginTop: 2 }}
                rowHeight={100}

            />



            <Modal
                // style={{ width: "100%" }}
                aria-labelledby="transition-modal-title"
                aria-describedby="transition-modal-description"
                open={isOpenChangeImgModal}
                onClose={() => setIsOpenChangeImgModal(false)}
                closeAfterTransition
                slots={{ backdrop: Backdrop }}
                slotProps={{
                    backdrop: {
                        timeout: 500,
                    },
                }}

            >
                <Fade in={isOpenChangeImgModal}>
                    <Box sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        bgcolor: 'background.paper',
                        boxShadow: 24,

                    }}>
                        <ChangeImgBanner
                            eventDataToChange={idOfClothesToChange && rows.filter((item) => { return item.id === idOfClothesToChange })}
                            processRowUpdate={processRowUpdate}
                            handleOpenChangeImgModal={handleOpenChangeImgModal}
                            setRows={setRows}
                            rows={rows}
                        />

                    </Box>
                </Fade>
            </Modal>



            <Modal
                style={{ width: "100%" }}
                aria-labelledby="transition-modal-title"
                aria-describedby="transition-modal-description"
                open={isOpenDeleteModal}
                onClose={handleOpenDeleteModal}
                closeAfterTransition
                slots={{ backdrop: Backdrop }}
                slotProps={{
                    backdrop: {
                        timeout: 500,
                    },
                }}

            >
                <Fade in={isOpenDeleteModal}>
                    <Box sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',


                        bgcolor: 'background.paper',
                        boxShadow: 24,

                    }}>
                        <DeleteConfirm
                            handleDeleteClick={handleDeleteClick}
                            handleOpenDeleteModal={handleOpenDeleteModal}
                        ></DeleteConfirm>
                    </Box>
                </Fade>
            </Modal>

        </div>
    );
}

export default ManageEvent;