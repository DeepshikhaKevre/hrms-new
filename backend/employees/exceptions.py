from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        errors = response.data
        message = "An error occurred."

        if isinstance(errors, dict):
            first_key = next(iter(errors))
            first_val = errors[first_key]
            if isinstance(first_val, list) and first_val:
                message = str(first_val[0])
            elif isinstance(first_val, str):
                message = first_val
        elif isinstance(errors, list) and errors:
            message = str(errors[0])
        return Response({
            'success': False,
            'message': message,
            'errors':  errors,
        }, status=response.status_code)
    return Response({
        'success': False,
        'message': 'Something went wrong on the server. Please try again.',
    }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
