from fastapi import HTTPException, status


class DeclarationNotFound(HTTPException):
    def __init__(self, declaration_id: str) -> None:
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Declaration {declaration_id} not found",
        )


class InvalidAction(HTTPException):
    def __init__(self, action: str) -> None:
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown action '{action}'",
        )


class IllegalTransition(HTTPException):
    def __init__(self, current: str, action: str) -> None:
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Cannot perform '{action}' on declaration in state '{current}'",
        )
